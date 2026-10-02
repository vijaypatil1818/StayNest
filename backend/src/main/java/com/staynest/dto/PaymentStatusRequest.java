package com.staynest.dto;

import com.staynest.entity.PaymentMethod;
import com.staynest.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public class PaymentStatusRequest {

    private PaymentStatus status;
    private PaymentMethod paymentMethod;
    private String transactionRef;
    private BigDecimal paidAmount;
    private LocalDate paidDate;

    public PaymentStatusRequest() {
    }

    public PaymentStatusRequest(PaymentStatus status) {
        this.status = status;
    }

    public PaymentStatusRequest(PaymentStatus status, PaymentMethod paymentMethod, String transactionRef, BigDecimal paidAmount, LocalDate paidDate) {
        this.status = status;
        this.paymentMethod = paymentMethod;
        this.transactionRef = transactionRef;
        this.paidAmount = paidAmount;
        this.paidDate = paidDate;
    }

    public PaymentStatus getStatus() {
        return status;
    }

    public void setStatus(PaymentStatus status) {
        this.status = status;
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

    public BigDecimal getPaidAmount() {
        return paidAmount;
    }

    public void setPaidAmount(BigDecimal paidAmount) {
        this.paidAmount = paidAmount;
    }

    public LocalDate getPaidDate() {
        return paidDate;
    }

    public void setPaidDate(LocalDate paidDate) {
        this.paidDate = paidDate;
    }
}
