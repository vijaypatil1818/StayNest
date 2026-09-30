package com.staynest.repository;

import com.staynest.entity.PaymentStatus;
import com.staynest.entity.RentPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RentPaymentRepository extends JpaRepository<RentPayment, Long> {
    List<RentPayment> findByTenantId(Long tenantId);
    List<RentPayment> findByTenantEmail(String email);
    List<RentPayment> findByPgId(Long pgId);
    List<RentPayment> findByPgIdIn(List<Long> pgIds);
    List<RentPayment> findByRoomId(Long roomId);
    List<RentPayment> findByBookingId(Long bookingId);
    List<RentPayment> findByStatus(PaymentStatus status);
    List<RentPayment> findByBillingMonthAndBillingYear(Integer billingMonth, Integer billingYear);
    Optional<RentPayment> findByTenantIdAndBillingMonthAndBillingYear(Long tenantId, Integer billingMonth, Integer billingYear);
    boolean existsByTenantIdAndBillingMonthAndBillingYear(Long tenantId, Integer billingMonth, Integer billingYear);
    Optional<RentPayment> findByInvoiceNumber(String invoiceNumber);
    boolean existsByInvoiceNumber(String invoiceNumber);
}
