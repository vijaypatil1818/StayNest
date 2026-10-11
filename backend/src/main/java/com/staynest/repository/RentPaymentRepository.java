package com.staynest.repository;

import com.staynest.entity.PaymentStatus;
import com.staynest.entity.RentPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Repository for {@link RentPayment} entities.
 *
 * Provides query methods for all common rent/payment access patterns
 * required by the frontend RentManagementPage and related views.
 */
@Repository
public interface RentPaymentRepository extends JpaRepository<RentPayment, Long> {

    // ---- By tenant ----

    @Query("SELECT r FROM RentPayment r WHERE r.tenant.id = :tenantId")
    List<RentPayment> findByTenantId(@Param("tenantId") Long tenantId);

    @Query("SELECT r FROM RentPayment r WHERE r.tenant.id = :tenantId AND r.paymentStatus = :status")
    List<RentPayment> findByTenantIdAndStatus(@Param("tenantId") Long tenantId,
                                              @Param("status") PaymentStatus status);

    // ---- By PG ----

    @Query("SELECT r FROM RentPayment r WHERE r.pg.id = :pgId")
    List<RentPayment> findByPgId(@Param("pgId") Long pgId);

    @Query("SELECT r FROM RentPayment r WHERE r.pg.id = :pgId AND r.paymentStatus = :status")
    List<RentPayment> findByPgIdAndStatus(@Param("pgId") Long pgId,
                                          @Param("status") PaymentStatus status);

    // ---- By room ----

    @Query("SELECT r FROM RentPayment r WHERE r.room.id = :roomId")
    List<RentPayment> findByRoomId(@Param("roomId") Long roomId);

    // ---- By booking ----

    @Query("SELECT r FROM RentPayment r WHERE r.booking.id = :bookingId")
    List<RentPayment> findByBookingId(@Param("bookingId") Long bookingId);

    // ---- By status ----

    List<RentPayment> findByPaymentStatus(PaymentStatus paymentStatus);

    // ---- By billing period ----

    @Query("SELECT r FROM RentPayment r WHERE r.billingYear = :year AND r.billingMonth = :month")
    List<RentPayment> findByBillingPeriod(@Param("year") Integer year,
                                           @Param("month") String month);

    @Query("SELECT r FROM RentPayment r WHERE r.billingYear = :year")
    List<RentPayment> findByBillingYear(@Param("year") Integer year);

    // ---- Unique invoice lookup ----

    @Query("SELECT r FROM RentPayment r WHERE r.tenant.id = :tenantId AND r.billingMonth = :month AND r.billingYear = :year")
    Optional<RentPayment> findByTenantIdAndBillingPeriod(@Param("tenantId") Long tenantId,
                                                          @Param("month") String month,
                                                          @Param("year") Integer year);

    // ---- Overdue detection (past due date and not fully paid) ----

    @Query("SELECT r FROM RentPayment r WHERE r.dueDate < :today AND r.paymentStatus IN (com.staynest.entity.PaymentStatus.PENDING, com.staynest.entity.PaymentStatus.PARTIALLY_PAID, com.staynest.entity.PaymentStatus.OVERDUE)")
    List<RentPayment> findOverduePayments(@Param("today") LocalDate today);

    // ---- Aggregate queries for dashboard KPIs ----

    @Query("SELECT COALESCE(SUM(r.paidAmount), 0) FROM RentPayment r WHERE r.pg.id = :pgId")
    BigDecimal sumPaidAmountByPgId(@Param("pgId") Long pgId);

    @Query("SELECT COALESCE(SUM(r.pendingAmount), 0) FROM RentPayment r WHERE r.pg.id = :pgId")
    BigDecimal sumPendingAmountByPgId(@Param("pgId") Long pgId);

    @Query("SELECT COALESCE(SUM(r.paidAmount), 0) FROM RentPayment r")
    BigDecimal sumTotalPaidAmount();

    @Query("SELECT COALESCE(SUM(r.pendingAmount), 0) FROM RentPayment r")
    BigDecimal sumTotalPendingAmount();

    // ---- Count helpers ----

    long countByPaymentStatus(PaymentStatus paymentStatus);

    @Query("SELECT COUNT(r) FROM RentPayment r WHERE r.tenant.id = :tenantId")
    long countByTenantId(@Param("tenantId") Long tenantId);

    @Query("SELECT COUNT(r) FROM RentPayment r WHERE r.pg.id = :pgId")
    long countByPgId(@Param("pgId") Long pgId);
}
