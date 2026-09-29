package com.staynest.entity;

/**
 * Supported payment methods for rent transactions.
 * Matches frontend PaymentMethod type: 'UPI' | 'Card' | 'NetBanking' | 'Cash'
 */
public enum PaymentMethod {
    UPI,
    CARD,
    NET_BANKING,
    CASH
}
