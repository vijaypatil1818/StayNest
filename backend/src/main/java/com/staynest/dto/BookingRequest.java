package com.staynest.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public class BookingRequest {

    @NotNull(message = "PG Property ID is required")
    private Long pgId;

    @NotNull(message = "Room ID is required")
    private Long roomId;

    // Optional: Only ADMIN may specify a target tenant; for TENANT users, authenticated JWT user is always used.
    private Long tenantId;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate bookingDate;

    @NotNull(message = "Move-in date is required")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate moveInDate;

    @DecimalMin(value = "0.00", message = "Monthly rent cannot be negative")
    private BigDecimal monthlyRent;

    @DecimalMin(value = "0.00", message = "Security deposit cannot be negative")
    private BigDecimal securityDeposit;

    @DecimalMin(value = "0.00", message = "Total amount cannot be negative")
    private BigDecimal totalAmount;

    public BookingRequest() {
    }

    public BookingRequest(Long pgId, Long roomId, LocalDate moveInDate) {
        this.pgId = pgId;
        this.roomId = roomId;
        this.moveInDate = moveInDate;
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

    public Long getTenantId() {
        return tenantId;
    }

    public void setTenantId(Long tenantId) {
        this.tenantId = tenantId;
    }

    public LocalDate getBookingDate() {
        return bookingDate;
    }

    public void setBookingDate(LocalDate bookingDate) {
        this.bookingDate = bookingDate;
    }

    public LocalDate getMoveInDate() {
        return moveInDate;
    }

    public void setMoveInDate(LocalDate moveInDate) {
        this.moveInDate = moveInDate;
    }

    public BigDecimal getMonthlyRent() {
        return monthlyRent;
    }

    public void setMonthlyRent(BigDecimal monthlyRent) {
        this.monthlyRent = monthlyRent;
    }

    public BigDecimal getSecurityDeposit() {
        return securityDeposit;
    }

    public void setSecurityDeposit(BigDecimal securityDeposit) {
        this.securityDeposit = securityDeposit;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }
}
