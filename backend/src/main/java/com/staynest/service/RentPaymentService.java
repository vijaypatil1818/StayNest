package com.staynest.service;

import com.staynest.dto.PaymentStatusRequest;
import com.staynest.dto.RecordPaymentRequest;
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
import java.util.Optional;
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
    public RentPaymentResponse createInvoice(RentPaymentRequest request, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        // Enforce role authorization: only ADMIN or OWNER can create invoices
        if (currentUser.getRole() == UserRole.TENANT) {
            throw new AccessDeniedException("Tenants are not permitted to create rent invoices");
        }

        // Validate entity existence
        User tenant = userRepository.findById(request.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + request.getTenantId()));

        PgProperty pg = pgRepository.findById(request.getPgId())
                .orElseThrow(() -> new ResourceNotFoundException("PG property not found with id: " + request.getPgId()));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + request.getRoomId()));

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + request.getBookingId()));

        // Validate PG ownership for OWNER role
        if (currentUser.getRole() == UserRole.OWNER) {
            if (pg.getOwner() == null || !pg.getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You are only authorized to create invoices for your own properties");
            }
        }

        // Validate relational integrity
        if (room.getPg() == null || !room.getPg().getId().equals(pg.getId())) {
            throw new IllegalArgumentException(String.format(
                    "Room %s does not belong to PG property '%s'",
                    room.getRoomNumber(), pg.getName()
            ));
        }

        if (booking.getPg() == null || !booking.getPg().getId().equals(pg.getId())) {
            throw new IllegalArgumentException(String.format(
                    "Booking ID %d does not belong to PG property '%s'",
                    booking.getId(), pg.getName()
            ));
        }

        if (booking.getRoom() == null || !booking.getRoom().getId().equals(room.getId())) {
            throw new IllegalArgumentException(String.format(
                    "Booking ID %d does not belong to room %s",
                    booking.getId(), room.getRoomNumber()
            ));
        }

        if (booking.getTenant() == null || !booking.getTenant().getId().equals(tenant.getId())) {
            throw new IllegalArgumentException(String.format(
                    "Booking ID %d does not belong to tenant %s",
                    booking.getId(), tenant.getName()
            ));
        }

        // Enforce duplicate prevention: one invoice per tenant per billing month + year
        String month = request.getBillingMonth().trim();
        Integer year = request.getBillingYear();
        Optional<RentPayment> existing = rentPaymentRepository.findByTenantIdAndBillingPeriod(tenant.getId(), month, year);
        if (existing.isPresent()) {
            throw new IllegalArgumentException(String.format(
                    "Rent invoice already exists for tenant %s for %s %d",
                    tenant.getName(), month, year
            ));
        }

        // Automatic financial calculations
        BigDecimal rentAmount = request.getRentAmount();
        BigDecimal maintenanceAmount = request.getMaintenanceAmount() != null ? request.getMaintenanceAmount() : BigDecimal.ZERO;
        BigDecimal electricityAmount = request.getElectricityAmount() != null ? request.getElectricityAmount() : BigDecimal.ZERO;

        BigDecimal totalAmount = (request.getTotalAmount() != null && request.getTotalAmount().compareTo(BigDecimal.ZERO) > 0)
                ? request.getTotalAmount()
                : rentAmount.add(maintenanceAmount).add(electricityAmount);

        BigDecimal paidAmount = BigDecimal.ZERO;
        BigDecimal pendingAmount = totalAmount;

        LocalDate dueDate = request.getDueDate();
        PaymentStatus initialStatus = (dueDate != null && dueDate.isBefore(LocalDate.now()))
                ? PaymentStatus.OVERDUE
                : PaymentStatus.PENDING;

        RentPayment rentPayment = new RentPayment();
        rentPayment.setTenant(tenant);
        rentPayment.setBooking(booking);
        rentPayment.setPg(pg);
        rentPayment.setRoom(room);
        rentPayment.setBillingMonth(month);
        rentPayment.setBillingYear(year);
        rentPayment.setRentAmount(rentAmount);
        rentPayment.setMaintenanceAmount(maintenanceAmount);
        rentPayment.setElectricityAmount(electricityAmount);
        rentPayment.setTotalAmount(totalAmount);
        rentPayment.setPaidAmount(paidAmount);
        rentPayment.setPendingAmount(pendingAmount);
        rentPayment.setDueDate(dueDate);
        rentPayment.setPaymentStatus(initialStatus);

        RentPayment saved = rentPaymentRepository.save(rentPayment);
        return RentPaymentResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<RentPaymentResponse> getAllInvoices(Long pgId, Long roomId, Long tenantId,
                                                    PaymentStatus status, Integer year,
                                                    String month, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        List<RentPayment> invoices;

        if (currentUser.getRole() == UserRole.TENANT) {
            // Tenants can ONLY view their own invoices (ignore tenantId query param)
            invoices = rentPaymentRepository.findByTenantId(currentUser.getId());
        } else if (currentUser.getRole() == UserRole.OWNER) {
            // Owners can only view invoices for properties they own
            invoices = rentPaymentRepository.findAll().stream()
                    .filter(i -> i.getPg() != null && i.getPg().getOwner() != null &&
                            i.getPg().getOwner().getId().equals(currentUser.getId()))
                    .collect(Collectors.toList());
        } else {
            // ADMIN can view all invoices
            invoices = rentPaymentRepository.findAll();
        }

        // Apply filters
        return invoices.stream()
                .filter(i -> pgId == null || (i.getPg() != null && i.getPg().getId().equals(pgId)))
                .filter(i -> roomId == null || (i.getRoom() != null && i.getRoom().getId().equals(roomId)))
                .filter(i -> (currentUser.getRole() == UserRole.TENANT) ||
                        (tenantId == null || (i.getTenant() != null && i.getTenant().getId().equals(tenantId))))
                .filter(i -> status == null || i.getPaymentStatus() == status)
                .filter(i -> year == null || (i.getBillingYear() != null && i.getBillingYear().equals(year)))
                .filter(i -> month == null || (i.getBillingMonth() != null && i.getBillingMonth().equalsIgnoreCase(month.trim())))
                .map(i -> {
                    // Update overdue state if not paid and due date is past
                    if ((i.getPaymentStatus() == PaymentStatus.PENDING || i.getPaymentStatus() == PaymentStatus.PARTIALLY_PAID) &&
                            i.getDueDate() != null && i.getDueDate().isBefore(LocalDate.now())) {
                        i.setPaymentStatus(PaymentStatus.OVERDUE);
                    }
                    return RentPaymentResponse.fromEntity(i);
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RentPaymentResponse getInvoiceById(Long id, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        RentPayment invoice = rentPaymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rent payment invoice not found with id: " + id));

        verifyInvoiceAccess(invoice, currentUser, "view");

        // Dynamically reflect overdue status if applicable
        if ((invoice.getPaymentStatus() == PaymentStatus.PENDING || invoice.getPaymentStatus() == PaymentStatus.PARTIALLY_PAID) &&
                invoice.getDueDate() != null && invoice.getDueDate().isBefore(LocalDate.now())) {
            invoice.setPaymentStatus(PaymentStatus.OVERDUE);
        }

        return RentPaymentResponse.fromEntity(invoice);
    }

    @Transactional
    public RentPaymentResponse recordPayment(Long id, RecordPaymentRequest request, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        RentPayment invoice = rentPaymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rent payment invoice not found with id: " + id));

        // Authorization checks
        if (currentUser.getRole() == UserRole.TENANT) {
            if (invoice.getTenant() == null || !invoice.getTenant().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You are not authorized to make payments on another tenant's invoice");
            }
        } else if (currentUser.getRole() == UserRole.OWNER) {
            if (invoice.getPg() == null || invoice.getPg().getOwner() == null ||
                    !invoice.getPg().getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You are only authorized to record payments for your own properties");
            }
        }

        // Validate invoice is not already fully paid
        if (invoice.getPaymentStatus() == PaymentStatus.PAID || invoice.getPendingAmount().compareTo(BigDecimal.ZERO) == 0) {
            throw new IllegalArgumentException("This invoice is already fully paid");
        }

        // Validate payment amount
        BigDecimal paymentAmount = request.getAmount();
        if (paymentAmount == null || paymentAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero");
        }

        if (paymentAmount.compareTo(invoice.getPendingAmount()) > 0) {
            throw new IllegalArgumentException(String.format(
                    "Payment amount (₹%s) cannot exceed pending amount (₹%s)",
                    paymentAmount, invoice.getPendingAmount()
            ));
        }

        // Apply payment math
        BigDecimal newPaidAmount = invoice.getPaidAmount().add(paymentAmount);
        BigDecimal newPendingAmount = invoice.getTotalAmount().subtract(newPaidAmount);
        if (newPendingAmount.compareTo(BigDecimal.ZERO) < 0) {
            newPendingAmount = BigDecimal.ZERO;
        }

        invoice.setPaidAmount(newPaidAmount);
        invoice.setPendingAmount(newPendingAmount);

        // Status transition: PAID if pending is 0, PARTIALLY_PAID if some pending remains
        if (newPendingAmount.compareTo(BigDecimal.ZERO) == 0) {
            invoice.setPaymentStatus(PaymentStatus.PAID);
        } else {
            invoice.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        }

        LocalDate paidDate = request.getPaidDate() != null ? request.getPaidDate() : LocalDate.now();
        invoice.setPaidDate(paidDate);
        invoice.setPaymentMethod(request.getPaymentMethod());

        if (request.getTransactionRef() != null && !request.getTransactionRef().trim().isEmpty()) {
            invoice.setTransactionRef(request.getTransactionRef().trim());
        }

        RentPayment updated = rentPaymentRepository.save(invoice);
        return RentPaymentResponse.fromEntity(updated);
    }

    @Transactional
    public RentPaymentResponse updatePaymentStatus(Long id, PaymentStatusRequest request, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        // Tenants are strictly forbidden from modifying invoice status/details
        if (currentUser.getRole() == UserRole.TENANT) {
            throw new AccessDeniedException("Tenants are not permitted to modify invoice status or details");
        }

        RentPayment invoice = rentPaymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rent payment invoice not found with id: " + id));

        // Validate PG ownership for OWNER role
        if (currentUser.getRole() == UserRole.OWNER) {
            if (invoice.getPg() == null || invoice.getPg().getOwner() == null ||
                    !invoice.getPg().getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You are only authorized to manage invoices for your own properties");
            }
        }

        if (request.getStatus() != null) {
            invoice.setPaymentStatus(request.getStatus());
        }

        if (request.getPaymentMethod() != null) {
            invoice.setPaymentMethod(request.getPaymentMethod());
        }

        if (request.getTransactionRef() != null) {
            invoice.setTransactionRef(request.getTransactionRef().trim());
        }

        if (request.getPaidDate() != null) {
            invoice.setPaidDate(request.getPaidDate());
        }

        if (request.getPaidAmount() != null) {
            BigDecimal paid = request.getPaidAmount();
            if (paid.compareTo(invoice.getTotalAmount()) > 0) {
                throw new IllegalArgumentException("Paid amount cannot exceed total amount");
            }
            invoice.setPaidAmount(paid);
            BigDecimal pending = invoice.getTotalAmount().subtract(paid);
            if (pending.compareTo(BigDecimal.ZERO) < 0) {
                pending = BigDecimal.ZERO;
            }
            invoice.setPendingAmount(pending);

            if (pending.compareTo(BigDecimal.ZERO) == 0) {
                invoice.setPaymentStatus(PaymentStatus.PAID);
            } else if (paid.compareTo(BigDecimal.ZERO) > 0) {
                invoice.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
            }
        }

        RentPayment updated = rentPaymentRepository.save(invoice);
        return RentPaymentResponse.fromEntity(updated);
    }

    @Transactional
    public void deleteInvoice(Long id, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentUserEmail));

        // Tenants cannot delete invoices
        if (currentUser.getRole() == UserRole.TENANT) {
            throw new AccessDeniedException("Tenants are not permitted to delete rent invoices");
        }

        RentPayment invoice = rentPaymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rent payment invoice not found with id: " + id));

        // Validate PG ownership for OWNER role
        if (currentUser.getRole() == UserRole.OWNER) {
            if (invoice.getPg() == null || invoice.getPg().getOwner() == null ||
                    !invoice.getPg().getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You are only authorized to delete invoices for your own properties");
            }
        }

        rentPaymentRepository.delete(invoice);
    }

    private void verifyInvoiceAccess(RentPayment invoice, User currentUser, String action) {
        if (currentUser.getRole() == UserRole.ADMIN) {
            return;
        }

        if (currentUser.getRole() == UserRole.TENANT) {
            if (invoice.getTenant() != null && invoice.getTenant().getId().equals(currentUser.getId())) {
                return;
            }
            throw new AccessDeniedException(String.format("Access denied: You do not have permission to %s this invoice", action));
        }

        if (currentUser.getRole() == UserRole.OWNER) {
            if (invoice.getPg() != null && invoice.getPg().getOwner() != null &&
                    invoice.getPg().getOwner().getId().equals(currentUser.getId())) {
                return;
            }
            throw new AccessDeniedException(String.format("Access denied: You can only %s invoices for your own properties", action));
        }

        throw new AccessDeniedException(String.format("Access denied: Insufficient permissions to %s invoice", action));
    }

    @Transactional(readOnly = true)
    public List<RentPaymentResponse> getOverdueInvoices(LocalDate targetDate, String userEmail) {
        User user = userRepository.findByEmail(userEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));
        LocalDate date = (targetDate != null) ? targetDate : LocalDate.now();
        List<RentPayment> list = rentPaymentRepository.findOverduePayments(date);

        if (user.getRole() == UserRole.TENANT) {
            list = list.stream()
                    .filter(r -> r.getTenant().getId().equals(user.getId()))
                    .collect(Collectors.toList());
        } else if (user.getRole() == UserRole.OWNER) {
            list = list.stream()
                    .filter(r -> r.getPg().getOwner() != null && r.getPg().getOwner().getId().equals(user.getId()))
                    .collect(Collectors.toList());
        }

        list.forEach(r -> r.setPaymentStatus(PaymentStatus.OVERDUE));
        return list.stream().map(RentPaymentResponse::fromEntity).collect(Collectors.toList());
    }
}
