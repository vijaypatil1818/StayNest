package com.staynest.entity;

/**
 * Payment status for a rent invoice.
 * Matches frontend InvoiceStatus type: 'paid' | 'pending' | 'partially_paid' | 'overdue'
 */
public enum PaymentStatus {
    PENDING,
    PAID,
    PARTIALLY_PAID,
    OVERDUE
}
