package com.staynest.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public class RentPaymentRequest {

    @NotNull(message = "Tenant ID is required")
    private Long tenantId;

    @NotNull(message = "Booking ID is required")
    private Long bookingId;

    @NotNull(message = "PG ID is required")
    private Long pgId;

    @NotNull(message = "Room ID is required")
    private Long roomId;

    @NotBlank(message = "Billing month is required")
    private String billingMonth;

    @NotNull(message = "Billing year is required")
    @Min(value = 2020, message = "Billing year must be 2020 or later")
    private Integer billingYear;

    @NotNull(message = "Rent amount is required")
    @DecimalMin(value = "0.00", message = "Rent amount cannot be negative")
    private BigDecimal rentAmount;

    @DecimalMin(value = "0.00", message = "Maintenance amount cannot be negative")
    private BigDecimal maintenanceAmount = BigDecimal.ZERO;

    @DecimalMin(value = "0.00", message = "Electricity amount cannot be negative")
    private BigDecimal electricityAmount = BigDecimal.ZERO;

    private BigDecimal totalAmount;

    @NotNull(message = "Due date is required")
    private LocalDate dueDate;

    public RentPaymentRequest() {
    }

    public RentPaymentRequest(Long tenantId, Long bookingId, Long pgId, Long roomId,
                              String billingMonth, Integer billingYear, BigDecimal rentAmount,
                              BigDecimal maintenanceAmount, BigDecimal electricityAmount,
                              BigDecimal totalAmount, LocalDate dueDate) {
        this.tenantId = tenantId;
        this.bookingId = bookingId;
        this.pgId = pgId;
        this.roomId = roomId;
        this.billingMonth = billingMonth;
        this.billingYear = billingYear;
        this.rentAmount = rentAmount;
        this.maintenanceAmount = maintenanceAmount != null ? maintenanceAmount : BigDecimal.ZERO;
        this.electricityAmount = electricityAmount != null ? electricityAmount : BigDecimal.ZERO;
        this.totalAmount = totalAmount;
        this.dueDate = dueDate;
    }

    public Long getTenantId() {
        return tenantId;
    }

    public void setTenantId(Long tenantId) {
        this.tenantId = tenantId;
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

    public Long getRoomId() {
        return roomId;
    }

    public void setRoomId(Long roomId) {
        this.roomId = roomId;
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

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }
}
