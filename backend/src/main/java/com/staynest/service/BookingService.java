package com.staynest.service;

import com.staynest.dto.BookingRequest;
import com.staynest.dto.BookingResponse;
import com.staynest.entity.*;
import com.staynest.exception.ResourceNotFoundException;
import com.staynest.repository.BookingRepository;
import com.staynest.repository.PgPropertyRepository;
import com.staynest.repository.RoomRepository;
import com.staynest.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PgPropertyRepository pgRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    public BookingService(BookingRepository bookingRepository,
                          PgPropertyRepository pgRepository,
                          RoomRepository roomRepository,
                          UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.pgRepository = pgRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BookingResponse createBooking(BookingRequest request, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        // Important: Get tenant from authenticated JWT for TENANT role
        User tenant;
        if (currentUser.getRole() == UserRole.ADMIN && request.getTenantId() != null) {
            tenant = userRepository.findById(request.getTenantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + request.getTenantId()));
        } else {
            tenant = currentUser;
        }

        // Validate PG
        PgProperty pg = pgRepository.findById(request.getPgId())
                .orElseThrow(() -> new ResourceNotFoundException("PG property not found with id: " + request.getPgId()));

        // Validate Room
        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + request.getRoomId()));

        // Validate Room-PG relationship
        if (!room.getPg().getId().equals(pg.getId())) {
            throw new IllegalArgumentException(String.format(
                    "Room %s (ID: %d) does not belong to PG property '%s' (ID: %d)",
                    room.getRoomNumber(), room.getId(), pg.getName(), pg.getId()
            ));
        }

        // Check room availability
        if (room.getStatus() == RoomStatus.OCCUPIED || room.getStatus() == RoomStatus.MAINTENANCE) {
            throw new IllegalArgumentException(String.format(
                    "Room %s is currently in %s status and cannot accept new bookings",
                    room.getRoomNumber(), room.getStatus()
            ));
        }

        if (room.getOccupiedBeds() >= room.getCapacity()) {
            throw new IllegalArgumentException(String.format(
                    "Room %s has reached maximum capacity (%d/%d beds occupied)",
                    room.getRoomNumber(), room.getOccupiedBeds(), room.getCapacity()
            ));
        }

        // Prevent duplicate/conflicting active bookings for the same tenant and room
        List<Booking> tenantExistingActive = bookingRepository.findByTenantId(tenant.getId()).stream()
                .filter(b -> b.getRoom().getId().equals(room.getId()))
                .filter(b -> b.getStatus() == BookingStatus.PENDING || b.getStatus() == BookingStatus.APPROVED)
                .toList();

        if (!tenantExistingActive.isEmpty()) {
            throw new IllegalArgumentException(String.format(
                    "Tenant %s already has an active booking for room %s (Status: %s)",
                    tenant.getName(), room.getRoomNumber(), tenantExistingActive.get(0).getStatus()
            ));
        }

        // Prevent exceeding room bed capacity with pending + approved bookings
        long activeBookingsCount = bookingRepository.findByRoomId(room.getId()).stream()
                .filter(b -> b.getStatus() == BookingStatus.PENDING || b.getStatus() == BookingStatus.APPROVED)
                .count();

        if (activeBookingsCount >= room.getCapacity()) {
            throw new IllegalArgumentException(String.format(
                    "Room %s is at full capacity with existing pending/approved bookings (%d active bookings for capacity %d)",
                    room.getRoomNumber(), activeBookingsCount, room.getCapacity()
            ));
        }

        // Calculate and default financial amounts
        BigDecimal rent = (request.getMonthlyRent() != null && request.getMonthlyRent().compareTo(BigDecimal.ZERO) > 0)
                ? request.getMonthlyRent()
                : room.getRent();

        BigDecimal deposit = (request.getSecurityDeposit() != null && request.getSecurityDeposit().compareTo(BigDecimal.ZERO) >= 0)
                ? request.getSecurityDeposit()
                : (room.getSecurityDeposit() != null ? room.getSecurityDeposit() : BigDecimal.ZERO);

        BigDecimal total = (request.getTotalAmount() != null && request.getTotalAmount().compareTo(BigDecimal.ZERO) > 0)
                ? request.getTotalAmount()
                : rent.add(deposit);

        LocalDate bookingDate = request.getBookingDate() != null ? request.getBookingDate() : LocalDate.now();
        LocalDate moveInDate = request.getMoveInDate();
        if (moveInDate == null) {
            throw new IllegalArgumentException("Move-in date is required");
        }

        Booking booking = new Booking();
        booking.setTenant(tenant);
        booking.setRoom(room);
        booking.setPg(pg);
        booking.setStatus(BookingStatus.PENDING);
        booking.setBookingDate(bookingDate);
        booking.setMoveInDate(moveInDate);
        booking.setMonthlyRent(rent);
        booking.setSecurityDeposit(deposit);
        booking.setTotalAmount(total);

        Booking saved = bookingRepository.save(booking);
        return BookingResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAllBookings(Long pgId, Long roomId, Long tenantId, BookingStatus status, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        List<Booking> bookings;

        if (currentUser.getRole() == UserRole.TENANT) {
            // Tenants can only see their own bookings
            bookings = bookingRepository.findByTenantId(currentUser.getId());
        } else if (currentUser.getRole() == UserRole.OWNER) {
            // Owners can only view bookings for properties they own
            bookings = bookingRepository.findAll().stream()
                    .filter(b -> b.getPg() != null && b.getPg().getOwner() != null && b.getPg().getOwner().getId().equals(currentUser.getId()))
                    .collect(Collectors.toList());
        } else {
            // ADMIN can view all bookings
            bookings = bookingRepository.findAll();
        }

        // Apply optional filters
        return bookings.stream()
                .filter(b -> pgId == null || (b.getPg() != null && b.getPg().getId().equals(pgId)))
                .filter(b -> roomId == null || (b.getRoom() != null && b.getRoom().getId().equals(roomId)))
                .filter(b -> tenantId == null || (b.getTenant() != null && b.getTenant().getId().equals(tenantId)))
                .filter(b -> status == null || b.getStatus() == status)
                .map(BookingResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        verifyBookingAccess(booking, currentUser, "view");

        return BookingResponse.fromEntity(booking);
    }

    @Transactional
    public BookingResponse updateBookingStatus(Long id, BookingStatus newStatus, String reason, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        BookingStatus previousStatus = booking.getStatus();

        // Enforce role-based transition constraints
        if (currentUser.getRole() == UserRole.TENANT) {
            if (!booking.getTenant().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You are not authorized to modify another tenant's booking");
            }
            if (newStatus != BookingStatus.CANCELLED) {
                throw new AccessDeniedException("Tenants are only permitted to cancel their own bookings");
            }
            if (previousStatus == BookingStatus.COMPLETED) {
                throw new IllegalArgumentException("Completed bookings cannot be cancelled");
            }
        } else if (currentUser.getRole() == UserRole.OWNER) {
            if (!booking.getPg().getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You are only authorized to manage bookings for your own properties");
            }
        }

        // Maintain room capacity and occupancy consistency
        Room room = booking.getRoom();
        if (room != null) {
            if (newStatus == BookingStatus.APPROVED && previousStatus != BookingStatus.APPROVED) {
                if (room.getOccupiedBeds() < room.getCapacity()) {
                    room.setOccupiedBeds(room.getOccupiedBeds() + 1);
                }
                if (room.getOccupiedBeds() >= room.getCapacity()) {
                    room.setStatus(RoomStatus.OCCUPIED);
                } else {
                    room.setStatus(RoomStatus.PARTIALLY_OCCUPIED);
                }
                roomRepository.save(room);
            } else if (previousStatus == BookingStatus.APPROVED && (newStatus == BookingStatus.CANCELLED || newStatus == BookingStatus.REJECTED)) {
                room.setOccupiedBeds(Math.max(0, room.getOccupiedBeds() - 1));
                if (room.getOccupiedBeds() == 0) {
                    room.setStatus(RoomStatus.AVAILABLE);
                } else {
                    room.setStatus(RoomStatus.PARTIALLY_OCCUPIED);
                }
                roomRepository.save(room);
            }
        }

        booking.setStatus(newStatus);
        Booking updated = bookingRepository.save(booking);
        return BookingResponse.fromEntity(updated);
    }

    @Transactional
    public void deleteBooking(Long id, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        verifyBookingAccess(booking, currentUser, "delete");

        // Release bed count if deleting an active approved booking
        if (booking.getStatus() == BookingStatus.APPROVED && booking.getRoom() != null) {
            Room room = booking.getRoom();
            room.setOccupiedBeds(Math.max(0, room.getOccupiedBeds() - 1));
            if (room.getOccupiedBeds() == 0) {
                room.setStatus(RoomStatus.AVAILABLE);
            } else {
                room.setStatus(RoomStatus.PARTIALLY_OCCUPIED);
            }
            roomRepository.save(room);
        }

        bookingRepository.delete(booking);
    }

    private void verifyBookingAccess(Booking booking, User currentUser, String action) {
        if (currentUser.getRole() == UserRole.ADMIN) {
            return;
        }

        if (currentUser.getRole() == UserRole.TENANT) {
            if (booking.getTenant() != null && booking.getTenant().getId().equals(currentUser.getId())) {
                return;
            }
            throw new AccessDeniedException(String.format("Access denied: You do not have permission to %s this booking", action));
        }

        if (currentUser.getRole() == UserRole.OWNER) {
            if (booking.getPg() != null && booking.getPg().getOwner() != null &&
                    booking.getPg().getOwner().getId().equals(currentUser.getId())) {
                return;
            }
            throw new AccessDeniedException(String.format("Access denied: You can only %s bookings for your own properties", action));
        }

        throw new AccessDeniedException(String.format("Access denied: Insufficient permissions to %s booking", action));
    }
}
