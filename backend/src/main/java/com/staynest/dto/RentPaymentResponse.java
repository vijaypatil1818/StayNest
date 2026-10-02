package com.staynest.dto;

import com.staynest.entity.PaymentMethod;
import com.staynest.entity.PaymentStatus;
import com.staynest.entity.RentPayment;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class RentPaymentResponse {

    private Long id;
    private String invoiceNumber;
    private Long tenantId;
    private String tenantName;
    private String tenantEmail;
    private String tenantPhone;
    private Long bookingId;
    private Long pgId;
    private String pgName;
    private Long roomId;
    private String roomNumber;

    // Billing Period
    private String billingMonth;
    private String month;
    private Integer billingYear;
    private Integer year;

    // Amount Breakdown
    private BigDecimal rentAmount;
    private BigDecimal maintenanceAmount;
    private BigDecimal electricityAmount;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private BigDecimal pendingAmount;

    // Dates & Status
    private LocalDate dueDate;
    private LocalDate paidDate;
    private PaymentStatus status;
    private PaymentStatus paymentStatus;
    private PaymentMethod paymentMethod;
    private String transactionRef;
    private boolean overdue;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public RentPaymentResponse() {
    }

    public static RentPaymentResponse fromEntity(RentPayment entity) {
        if (entity == null) {
            return null;
        }

        RentPaymentResponse resp = new RentPaymentResponse();
        resp.setId(entity.getId());
        resp.setInvoiceNumber(String.format("INV-%d-%04d", entity.getBillingYear(), entity.getId()));

        if (entity.getTenant() != null) {
            resp.setTenantId(entity.getTenant().getId());
            resp.setTenantName(entity.getTenant().getName());
            resp.setTenantEmail(entity.getTenant().getEmail());
            resp.setTenantPhone(entity.getTenant().getPhone());
        }

        if (entity.getBooking() != null) {
            resp.setBookingId(entity.getBooking().getId());
        }

        if (entity.getPg() != null) {
            resp.setPgId(entity.getPg().getId());
            resp.setPgName(entity.getPg().getName());
        }

        if (entity.getRoom() != null) {
            resp.setRoomId(entity.getRoom().getId());
            resp.setRoomNumber(entity.getRoom().getRoomNumber());
        }

        resp.setBillingMonth(entity.getBillingMonth());
        resp.setMonth(entity.getBillingMonth());
        resp.setBillingYear(entity.getBillingYear());
        resp.setYear(entity.getBillingYear());

        resp.setRentAmount(entity.getRentAmount());
        resp.setMaintenanceAmount(entity.getMaintenanceAmount());
        resp.setElectricityAmount(entity.getElectricityAmount());
        resp.setTotalAmount(entity.getTotalAmount());
        resp.setPaidAmount(entity.getPaidAmount());
        resp.setPendingAmount(entity.getPendingAmount());

        resp.setDueDate(entity.getDueDate());
        resp.setPaidDate(entity.getPaidDate());

        resp.setStatus(entity.getPaymentStatus());
        resp.setPaymentStatus(entity.getPaymentStatus());
        resp.setPaymentMethod(entity.getPaymentMethod());
        resp.setTransactionRef(entity.getTransactionRef());

        boolean isOverdue = entity.getPaymentStatus() == PaymentStatus.OVERDUE ||
                (entity.getDueDate() != null &&
                 entity.getDueDate().isBefore(LocalDate.now()) &&
                 entity.getPaymentStatus() != PaymentStatus.PAID);
        resp.setOverdue(isOverdue);

        resp.setCreatedAt(entity.getCreatedAt());
        resp.setUpdatedAt(entity.getUpdatedAt());

        return resp;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
    }

    public Long getTenantId() {
        return tenantId;
    }

    public void setTenantId(Long tenantId) {
        this.tenantId = tenantId;
    }

    public String getTenantName() {
        return tenantName;
    }

    public void setTenantName(String tenantName) {
        this.tenantName = tenantName;
    }

    public String getTenantEmail() {
        return tenantEmail;
    }

    public void setTenantEmail(String tenantEmail) {
        this.tenantEmail = tenantEmail;
    }

    public String getTenantPhone() {
        return tenantPhone;
    }

    public void setTenantPhone(String tenantPhone) {
        this.tenantPhone = tenantPhone;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getPgId() {
        return pgId;
    }

    public void setPgId(Long pgId) {
        this.pgId = pgId;
    }

    public String getPgName() {
        return pgName;
    }

    public void setPgName(String pgName) {
        this.pgName = pgName;
    }

    public Long getRoomId() {
        return roomId;
    }

    public void setRoomId(Long roomId) {
        this.roomId = roomId;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public String getBillingMonth() {
        return billingMonth;
    }

    public void setBillingMonth(String billingMonth) {
        this.billingMonth = billingMonth;
    }

    public String getMonth() {
        return month;
    }

    public void setMonth(String month) {
        this.month = month;
    }

    public Integer getBillingYear() {
        return billingYear;
    }

    public void setBillingYear(Integer billingYear) {
        this.billingYear = billingYear;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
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

    public PaymentStatus getStatus() {
        return status;
    }

    public void setStatus(PaymentStatus status) {
        this.status = status;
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

    public boolean isOverdue() {
        return overdue;
    }

    public void setOverdue(boolean overdue) {
        this.overdue = overdue;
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
}
