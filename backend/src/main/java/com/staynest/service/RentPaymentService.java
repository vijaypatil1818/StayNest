package com.staynest.service;

import com.staynest.dto.RentPaymentRequest;
import com.staynest.dto.RentPaymentResponse;
import com.staynest.entity.*;
import com.staynest.exception.ResourceNotFoundException;
import com.staynest.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class RentPaymentService {

    private final RentPaymentRepository rentPaymentRepository;
    private final UserRepository userRepository;
    private final PgPropertyRepository pgRepository;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;

    public RentPaymentService(RentPaymentRepository rentPaymentRepository,
                              UserRepository userRepository,
                              PgPropertyRepository pgRepository,
                              RoomRepository roomRepository,
                              BookingRepository bookingRepository) {
        this.rentPaymentRepository = rentPaymentRepository;
        this.userRepository = userRepository;
        this.pgRepository = pgRepository;
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional
    public RentPaymentResponse createRentPayment(RentPaymentRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        // Rule: Only OWNER/ADMIN can create or modify invoices
        if (user.getRole() != UserRole.ADMIN && user.getRole() != UserRole.OWNER) {
            throw new AccessDeniedException("Only owners and administrators can create rent invoices");
        }

        if (request.getTenantId() == null) {
            throw new IllegalArgumentException("Tenant ID is required");
        }
        if (request.getPgId() == null) {
            throw new IllegalArgumentException("PG ID is required");
        }
        if (request.getRoomId() == null) {
            throw new IllegalArgumentException("Room ID is required");
        }
        if (request.getBillingMonth() == null || request.getBillingYear() == null) {
            throw new IllegalArgumentException("Billing month and year are required");
        }
        if (request.getBillingMonth() < 1 || request.getBillingMonth() > 12) {
            throw new IllegalArgumentException("Billing month must be between 1 and 12");
        }

        User tenant = userRepository.findById(request.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + request.getTenantId()));

        PgProperty pg = pgRepository.findById(request.getPgId())
                .orElseThrow(() -> new ResourceNotFoundException("PG property not found with id: " + request.getPgId()));

        // Rule: OWNER -> only for their own PGs
        if (user.getRole() == UserRole.OWNER && !pg.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You can only create invoices for your own PG properties");
        }

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + request.getRoomId()));

        // Validate relationship: Room belongs to PG
        if (!room.getPg().getId().equals(pg.getId())) {
            throw new IllegalArgumentException("Room does not belong to the selected PG property");
        }

        // Validate Booking if provided
        Booking booking = null;
        if (request.getBookingId() != null) {
            booking = bookingRepository.findById(request.getBookingId())
                    .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + request.getBookingId()));

            if (!booking.getTenant().getId().equals(tenant.getId())) {
                throw new IllegalArgumentException("Booking does not belong to the specified tenant");
            }
            if (!booking.getPg().getId().equals(pg.getId())) {
                throw new IllegalArgumentException("Booking does not belong to the specified PG property");
            }
            if (!booking.getRoom().getId().equals(room.getId())) {
                throw new IllegalArgumentException("Booking does not belong to the specified room");
            }
        }

        // Rule: Prevent duplicate invoice for tenant + billing month + year
        if (rentPaymentRepository.existsByTenantIdAndBillingMonthAndBillingYear(
                tenant.getId(), request.getBillingMonth(), request.getBillingYear())) {
            throw new IllegalArgumentException("An invoice already exists for tenant " + tenant.getId() +
                    " for " + request.getBillingMonth() + "/" + request.getBillingYear());
        }

        RentPayment payment = new RentPayment();
        payment.setTenant(tenant);
        payment.setPg(pg);
        payment.setRoom(room);
        payment.setBooking(booking);
        payment.setBillingMonth(request.getBillingMonth());
        payment.setBillingYear(request.getBillingYear());

        BigDecimal rent = request.getRentAmount() != null ? request.getRentAmount() : room.getRent();
        payment.setRentAmount(rent);
        payment.setMaintenanceAmount(request.getMaintenanceAmount() != null ? request.getMaintenanceAmount() : BigDecimal.ZERO);
        payment.setElectricityAmount(request.getElectricityAmount() != null ? request.getElectricityAmount() : BigDecimal.ZERO);

        LocalDate due = request.getDueDate() != null ? request.getDueDate() : LocalDate.of(request.getBillingYear(), request.getBillingMonth(), 5);
        payment.setDueDate(due);

        if (request.getPaidAmount() != null && request.getPaidAmount().compareTo(BigDecimal.ZERO) > 0) {
            payment.setPaidAmount(request.getPaidAmount());
            payment.setPaidDate(request.getPaidDate() != null ? request.getPaidDate() : LocalDate.now());
            payment.setPaymentMethod(request.getPaymentMethod());
            payment.setTransactionReference(request.getTransactionReference());
        } else {
            payment.setPaidAmount(BigDecimal.ZERO);
        }

        payment.setNotes(request.getNotes());
        payment.recalculateAmountsAndStatus();

        // Assign unique invoice number before save
        String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        payment.setInvoiceNumber(String.format("INV-%d-%02d-%s", payment.getBillingYear(), payment.getBillingMonth(), uniqueSuffix));

        RentPayment saved = rentPaymentRepository.save(payment);
        saved.setInvoiceNumber(String.format("INV-%d-%02d-%05d", saved.getBillingYear(), saved.getBillingMonth(), saved.getId()));
        saved = rentPaymentRepository.save(saved);

        return RentPaymentResponse.fromEntity(saved);
    }

    public List<RentPaymentResponse> getAllPayments(Long pgId, Long roomId, Long tenantId, PaymentStatus status,
                                                    Integer month, Integer year, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        List<RentPayment> list = rentPaymentRepository.findAll();

        // Role-based visibility
        if (user.getRole() == UserRole.TENANT) {
            // Rule: TENANT -> only their own payments
            list = list.stream().filter(p -> p.getTenant().getId().equals(user.getId())).collect(Collectors.toList());
        } else if (user.getRole() == UserRole.OWNER) {
            // Rule: OWNER -> payments for their own PGs
            list = list.stream().filter(p -> p.getPg().getOwner().getId().equals(user.getId())).collect(Collectors.toList());
        }

        // Additional filter parameters
        if (pgId != null) {
            list = list.stream().filter(p -> p.getPg().getId().equals(pgId)).collect(Collectors.toList());
        }
        if (roomId != null) {
            list = list.stream().filter(p -> p.getRoom().getId().equals(roomId)).collect(Collectors.toList());
        }
        if (tenantId != null && user.getRole() != UserRole.TENANT) {
            list = list.stream().filter(p -> p.getTenant().getId().equals(tenantId)).collect(Collectors.toList());
        }
        if (status != null) {
            list = list.stream().filter(p -> p.getStatus() == status).collect(Collectors.toList());
        }
        if (month != null) {
            list = list.stream().filter(p -> p.getBillingMonth().equals(month)).collect(Collectors.toList());
        }
        if (year != null) {
            list = list.stream().filter(p -> p.getBillingYear().equals(year)).collect(Collectors.toList());
        }

        return list.stream().map(RentPaymentResponse::fromEntity).collect(Collectors.toList());
    }

    public RentPaymentResponse getPaymentById(Long id, String userEmail) {
        RentPayment payment = rentPaymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rent payment not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        if (user.getRole() == UserRole.TENANT && !payment.getTenant().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not allowed to view this payment");
        }
        if (user.getRole() == UserRole.OWNER && !payment.getPg().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not allowed to view payments for this PG property");
        }

        return RentPaymentResponse.fromEntity(payment);
    }

    @Transactional
    public RentPaymentResponse updatePayment(Long id, RentPaymentRequest request, String userEmail) {
        RentPayment payment = rentPaymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rent payment not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        // Check if tenant is submitting a payment against their invoice
        boolean isTenantPaying = user.getRole() == UserRole.TENANT && payment.getTenant().getId().equals(user.getId());

        if (!isTenantPaying && user.getRole() != UserRole.ADMIN) {
            if (user.getRole() == UserRole.OWNER) {
                if (!payment.getPg().getOwner().getId().equals(user.getId())) {
                    throw new AccessDeniedException("You are not authorized to modify invoices for this PG");
                }
            } else {
                throw new AccessDeniedException("You are not authorized to modify this invoice");
            }
        }

        if (isTenantPaying) {
            // Tenant paying their rent
            BigDecimal payAmount = request.getAmount() != null ? request.getAmount() : request.getPaidAmount();
            if (payAmount == null || payAmount.compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("Payment amount must be greater than zero");
            }
            BigDecimal currentPaid = payment.getPaidAmount() != null ? payment.getPaidAmount() : BigDecimal.ZERO;
            payment.setPaidAmount(currentPaid.add(payAmount));
            payment.setPaidDate(request.getPaidDate() != null ? request.getPaidDate() : LocalDate.now());
            if (request.getPaymentMethod() != null) {
                payment.setPaymentMethod(request.getPaymentMethod());
            }
            if (request.getTransactionReference() != null) {
                payment.setTransactionReference(request.getTransactionReference());
            }
        } else {
            // OWNER or ADMIN modifying the invoice
            if (request.getBillingMonth() != null && request.getBillingYear() != null &&
                    (!request.getBillingMonth().equals(payment.getBillingMonth()) || !request.getBillingYear().equals(payment.getBillingYear()))) {
                if (rentPaymentRepository.existsByTenantIdAndBillingMonthAndBillingYear(
                        payment.getTenant().getId(), request.getBillingMonth(), request.getBillingYear())) {
                    throw new IllegalArgumentException("An invoice already exists for this tenant for month " +
                            request.getBillingMonth() + " and year " + request.getBillingYear());
                }
                payment.setBillingMonth(request.getBillingMonth());
                payment.setBillingYear(request.getBillingYear());
            }

            if (request.getRentAmount() != null) payment.setRentAmount(request.getRentAmount());
            if (request.getMaintenanceAmount() != null) payment.setMaintenanceAmount(request.getMaintenanceAmount());
            if (request.getElectricityAmount() != null) payment.setElectricityAmount(request.getElectricityAmount());
            if (request.getDueDate() != null) payment.setDueDate(request.getDueDate());

            if (request.getAmount() != null && request.getAmount().compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal currentPaid = payment.getPaidAmount() != null ? payment.getPaidAmount() : BigDecimal.ZERO;
                payment.setPaidAmount(currentPaid.add(request.getAmount()));
            } else if (request.getPaidAmount() != null) {
                payment.setPaidAmount(request.getPaidAmount());
            }

            if (request.getPaidDate() != null) payment.setPaidDate(request.getPaidDate());
            if (request.getPaymentMethod() != null) payment.setPaymentMethod(request.getPaymentMethod());
            if (request.getTransactionReference() != null) payment.setTransactionReference(request.getTransactionReference());
            if (request.getStatus() != null) payment.setStatus(request.getStatus());
            if (request.getNotes() != null) payment.setNotes(request.getNotes());
        }

        payment.recalculateAmountsAndStatus();
        RentPayment saved = rentPaymentRepository.save(payment);
        return RentPaymentResponse.fromEntity(saved);
    }

    @Transactional
    public void deletePayment(Long id, String userEmail) {
        RentPayment payment = rentPaymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rent payment not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        // Rule: Only OWNER/ADMIN can delete invoices
        if (user.getRole() != UserRole.ADMIN && !payment.getPg().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not authorized to delete this rent invoice");
        }

        rentPaymentRepository.delete(payment);
    }
}
