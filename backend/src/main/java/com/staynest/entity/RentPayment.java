package com.staynest.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Represents a monthly rent invoice for a tenant.
 *
 * Maps to the {@code rent_payments} table (V4 migration).
 * Mirrors the frontend {@code RentInvoice} interface defined in {@code src/types/index.ts}.
 *
 * <p>Field mapping from frontend type:
 * <pre>
 *   tenantId         -> tenant (FK)
 *   pgId             -> pg (FK)
 *   roomId           -> room (FK)
 *   month            -> billingMonth
 *   year             -> billingYear
 *   rentAmount       -> rentAmount
 *   maintenanceAmount-> maintenanceAmount
 *   electricityAmount-> electricityAmount
 *   totalAmount      -> totalAmount
 *   paidAmount       -> paidAmount
 *   pendingAmount    -> pendingAmount
 *   dueDate          -> dueDate
 *   paidDate         -> paidDate
 *   paymentMethod    -> paymentMethod
 *   transactionRef   -> transactionRef
 *   status           -> paymentStatus
 * </pre>
 */
@Entity
@Table(
    name = "rent_payments",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "idx_rent_unique_invoice",
            columnNames = {"tenant_id", "billing_month", "billing_year"}
        )
    }
)
public class RentPayment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ---- Core relationships ----

    @NotNull(message = "Tenant is required")
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tenant_id", nullable = false)
    private User tenant;

    @NotNull(message = "Booking is required")
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @NotNull(message = "PG property is required")
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "pg_id", nullable = false)
    private PgProperty pg;

    @NotNull(message = "Room is required")
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    // ---- Billing period ----

    @NotBlank(message = "Billing month is required")
    @Size(max = 20)
    @Column(name = "billing_month", nullable = false, length = 20)
    private String billingMonth;

    @NotNull(message = "Billing year is required")
    @Min(value = 2020, message = "Billing year must be 2020 or later")
    @Column(name = "billing_year", nullable = false)
    private Integer billingYear;

    // ---- Amount breakdown ----

    @NotNull(message = "Rent amount is required")
    @DecimalMin(value = "0.00", message = "Rent amount cannot be negative")
    @Column(name = "rent_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal rentAmount = BigDecimal.ZERO;

    @NotNull(message = "Maintenance amount is required")
    @DecimalMin(value = "0.00", message = "Maintenance amount cannot be negative")
    @Column(name = "maintenance_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal maintenanceAmount = BigDecimal.ZERO;

    @NotNull(message = "Electricity amount is required")
    @DecimalMin(value = "0.00", message = "Electricity amount cannot be negative")
    @Column(name = "electricity_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal electricityAmount = BigDecimal.ZERO;

    @NotNull(message = "Total amount is required")
    @DecimalMin(value = "0.00", message = "Total amount cannot be negative")
    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @NotNull(message = "Paid amount is required")
    @DecimalMin(value = "0.00", message = "Paid amount cannot be negative")
    @Column(name = "paid_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal paidAmount = BigDecimal.ZERO;

    @NotNull(message = "Pending amount is required")
    @DecimalMin(value = "0.00", message = "Pending amount cannot be negative")
    @Column(name = "pending_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal pendingAmount = BigDecimal.ZERO;

    // ---- Dates ----

    @NotNull(message = "Due date is required")
    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(name = "paid_date")
    private LocalDate paidDate;

    // ---- Payment info ----

    @NotNull(message = "Payment status is required")
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 20)
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", length = 20)
    private PaymentMethod paymentMethod;

    @Size(max = 100)
    @Column(name = "transaction_ref", length = 100)
    private String transactionRef;

    // ---- Timestamps ----

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    // ---- Constructors ----

    public RentPayment() {
    }

    /**
     * Convenience constructor for creating a new pending rent invoice.
     */
    public RentPayment(User tenant, Booking booking, PgProperty pg, Room room,
                       String billingMonth, Integer billingYear,
                       BigDecimal rentAmount, BigDecimal maintenanceAmount,
                       BigDecimal electricityAmount, BigDecimal totalAmount,
                       LocalDate dueDate) {
        this.tenant = tenant;
        this.booking = booking;
        this.pg = pg;
        this.room = room;
        this.billingMonth = billingMonth;
        this.billingYear = billingYear;
        this.rentAmount = rentAmount != null ? rentAmount : BigDecimal.ZERO;
        this.maintenanceAmount = maintenanceAmount != null ? maintenanceAmount : BigDecimal.ZERO;
        this.electricityAmount = electricityAmount != null ? electricityAmount : BigDecimal.ZERO;
        this.totalAmount = totalAmount != null ? totalAmount : BigDecimal.ZERO;
        this.paidAmount = BigDecimal.ZERO;
        this.pendingAmount = this.totalAmount;
        this.dueDate = dueDate;
        this.paymentStatus = PaymentStatus.PENDING;
    }

    // ---- Getters and Setters ----

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getTenant() {
        return tenant;
    }

    public void setTenant(User tenant) {
        this.tenant = tenant;
    }

    public Booking getBooking() {
        return booking;
    }

    public void setBooking(Booking booking) {
        this.booking = booking;
    }

    public PgProperty getPg() {
        return pg;
    }

    public void setPg(PgProperty pg) {
        this.pg = pg;
    }

    public Room getRoom() {
        return room;
    }

    public void setRoom(Room room) {
        this.room = room;
    }

    public String getBillingMonth() {
        return billingMonth;
    }

    public void setBillingMonth(String billingMonth) {
        this.billingMonth = billingMonth;
    }

    public Integer getBillingYear() {
        return billingYear;
    }

    public void setBillingYear(Integer billingYear) {
        this.billingYear = billingYear;
    }

    public BigDecimal getRentAmount() {
        return rentAmount;
    }

    public void setRentAmount(BigDecimal rentAmount) {
        this.rentAmount = rentAmount;
    }

    public BigDecimal getMaintenanceAmount() {
        return maintenanceAmount;
    }

    public void setMaintenanceAmount(BigDecimal maintenanceAmount) {
        this.maintenanceAmount = maintenanceAmount;
    }

    public BigDecimal getElectricityAmount() {
        return electricityAmount;
    }

    public void setElectricityAmount(BigDecimal electricityAmount) {
        this.electricityAmount = electricityAmount;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public BigDecimal getPaidAmount() {
        return paidAmount;
    }

    public void setPaidAmount(BigDecimal paidAmount) {
        this.paidAmount = paidAmount;
    }

    public BigDecimal getPendingAmount() {
        return pendingAmount;
    }

    public void setPendingAmount(BigDecimal pendingAmount) {
        this.pendingAmount = pendingAmount;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public LocalDate getPaidDate() {
        return paidDate;
    }

    public void setPaidDate(LocalDate paidDate) {
        this.paidDate = paidDate;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(PaymentStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getTransactionRef() {
        return transactionRef;
    }

    public void setTransactionRef(String transactionRef) {
        this.transactionRef = transactionRef;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    // ---- Convenience transient accessors ----

    @Transient
    public Long getTenantId() {
        return tenant != null ? tenant.getId() : null;
    }

    @Transient
    public Long getBookingId() {
        return booking != null ? booking.getId() : null;
    }

    @Transient
    public Long getPgId() {
        return pg != null ? pg.getId() : null;
    }

    @Transient
    public Long getRoomId() {
        return room != null ? room.getId() : null;
    }
}
