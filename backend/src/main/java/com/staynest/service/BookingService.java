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
    public BookingResponse createBooking(BookingRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        User tenant = user;
        if ((user.getRole() == UserRole.ADMIN || user.getRole() == UserRole.OWNER) && request.getTenantId() != null) {
            tenant = userRepository.findById(request.getTenantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + request.getTenantId()));
        }

        PgProperty pg = pgRepository.findById(request.getPgId())
                .orElseThrow(() -> new ResourceNotFoundException("PG not found with id: " + request.getPgId()));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + request.getRoomId()));

        if (!room.getPg().getId().equals(pg.getId())) {
            throw new IllegalArgumentException("Room does not belong to the selected PG property");
        }

        if (room.getStatus() == RoomStatus.OCCUPIED) {
            throw new IllegalStateException("Room is already fully occupied");
        }

        Booking booking = new Booking();
        booking.setTenant(tenant);
        booking.setPg(pg);
        booking.setRoom(room);
        booking.setStatus(BookingStatus.PENDING);
        booking.setBookingDate(request.getBookingDate() != null ? request.getBookingDate() : LocalDate.now());
        booking.setMoveInDate(request.getMoveInDate());
        booking.setMonthlyRent(request.getMonthlyRent());
        booking.setSecurityDeposit(request.getSecurityDeposit());

        BigDecimal total = request.getTotalAmount() != null
                ? request.getTotalAmount()
                : request.getMonthlyRent().add(request.getSecurityDeposit());
        booking.setTotalAmount(total);

        Booking saved = bookingRepository.save(booking);
        saved.setBookingNumber(String.format("BK-%05d", saved.getId()));
        saved = bookingRepository.save(saved);

        return BookingResponse.fromEntity(saved);
    }

    public List<BookingResponse> getAllBookings(Long pgId, Long roomId, Long tenantId, BookingStatus status, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        List<Booking> list = bookingRepository.findAll();

        if (user.getRole() == UserRole.TENANT) {
            list = list.stream().filter(b -> b.getTenant().getId().equals(user.getId())).collect(Collectors.toList());
        } else if (user.getRole() == UserRole.OWNER) {
            list = list.stream().filter(b -> b.getPg().getOwner().getId().equals(user.getId())).collect(Collectors.toList());
        }

        if (pgId != null) {
            list = list.stream().filter(b -> b.getPg().getId().equals(pgId)).collect(Collectors.toList());
        }
        if (roomId != null) {
            list = list.stream().filter(b -> b.getRoom().getId().equals(roomId)).collect(Collectors.toList());
        }
        if (tenantId != null) {
            list = list.stream().filter(b -> b.getTenant().getId().equals(tenantId)).collect(Collectors.toList());
        }
        if (status != null) {
            list = list.stream().filter(b -> b.getStatus() == status).collect(Collectors.toList());
        }

        return list.stream().map(BookingResponse::fromEntity).collect(Collectors.toList());
    }

    public BookingResponse getBookingById(Long id, String userEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        if (user.getRole() == UserRole.TENANT && !booking.getTenant().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not allowed to view this booking");
        }
        if (user.getRole() == UserRole.OWNER && !booking.getPg().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not allowed to view bookings for this property");
        }

        return BookingResponse.fromEntity(booking);
    }

    @Transactional
    public BookingResponse updateBookingStatus(Long id, BookingStatus status, String reason, String userEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        if (user.getRole() == UserRole.TENANT) {
            if (!booking.getTenant().getId().equals(user.getId())) {
                throw new AccessDeniedException("You can only cancel your own booking");
            }
            if (status != BookingStatus.CANCELLED) {
                throw new AccessDeniedException("Tenants are only allowed to cancel bookings");
            }
        } else if (user.getRole() == UserRole.OWNER) {
            if (!booking.getPg().getOwner().getId().equals(user.getId())) {
                throw new AccessDeniedException("You are not authorized to update bookings for this PG");
            }
        }

        booking.setStatus(status);
        if (reason != null) {
            booking.setRejectionReason(reason);
        }

        if (status == BookingStatus.APPROVED) {
            Room room = booking.getRoom();
            room.setOccupiedBeds(room.getOccupiedBeds() + 1);
            if (room.getOccupiedBeds() >= room.getCapacity()) {
                room.setStatus(RoomStatus.OCCUPIED);
            } else {
                room.setStatus(RoomStatus.PARTIALLY_OCCUPIED);
            }
            roomRepository.save(room);
        }

        Booking updated = bookingRepository.save(booking);
        return BookingResponse.fromEntity(updated);
    }

    @Transactional
    public void deleteBooking(Long id, String userEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        if (user.getRole() != UserRole.ADMIN && !booking.getPg().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not authorized to delete this booking");
        }

        bookingRepository.delete(booking);
    }
}
