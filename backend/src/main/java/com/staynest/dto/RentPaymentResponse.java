package com.staynest.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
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

    private Integer billingMonth;
    private Integer billingYear;

    private BigDecimal rentAmount;
    private BigDecimal maintenanceAmount;
    private BigDecimal electricityAmount;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private BigDecimal pendingAmount;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate dueDate;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate paidDate;

    private PaymentMethod paymentMethod;
    private String transactionReference;
    private PaymentStatus status;
    private String notes;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime updatedAt;

    public RentPaymentResponse() {
    }

    public static RentPaymentResponse fromEntity(RentPayment payment) {
        if (payment == null) return null;
        RentPaymentResponse res = new RentPaymentResponse();
        res.setId(payment.getId());
        res.setInvoiceNumber(payment.getInvoiceNumber());

        if (payment.getTenant() != null) {
            res.setTenantId(payment.getTenant().getId());
            res.setTenantName(payment.getTenant().getName());
            res.setTenantEmail(payment.getTenant().getEmail());
            res.setTenantPhone(payment.getTenant().getPhone());
        }

        if (payment.getBooking() != null) {
            res.setBookingId(payment.getBooking().getId());
        }

        if (payment.getPg() != null) {
            res.setPgId(payment.getPg().getId());
            res.setPgName(payment.getPg().getName());
        }

        if (payment.getRoom() != null) {
            res.setRoomId(payment.getRoom().getId());
            res.setRoomNumber(payment.getRoom().getRoomNumber());
        }

        res.setBillingMonth(payment.getBillingMonth());
        res.setBillingYear(payment.getBillingYear());
        res.setRentAmount(payment.getRentAmount());
        res.setMaintenanceAmount(payment.getMaintenanceAmount());
        res.setElectricityAmount(payment.getElectricityAmount());
        res.setTotalAmount(payment.getTotalAmount());
        res.setPaidAmount(payment.getPaidAmount());
        res.setPendingAmount(payment.getPendingAmount());
        res.setDueDate(payment.getDueDate());
        res.setPaidDate(payment.getPaidDate());
        res.setPaymentMethod(payment.getPaymentMethod());
        res.setTransactionReference(payment.getTransactionReference());
        res.setStatus(payment.getStatus());
        res.setNotes(payment.getNotes());
        res.setCreatedAt(payment.getCreatedAt());
        res.setUpdatedAt(payment.getUpdatedAt());

        return res;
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

    public Integer getBillingMonth() {
        return billingMonth;
    }

    public void setBillingMonth(Integer billingMonth) {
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

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getTransactionReference() {
        return transactionReference;
    }

    public void setTransactionReference(String transactionReference) {
        this.transactionReference = transactionReference;
    }

    public PaymentStatus getStatus() {
        return status;
    }

    public void setStatus(PaymentStatus status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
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
