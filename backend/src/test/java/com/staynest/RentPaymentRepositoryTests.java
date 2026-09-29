package com.staynest;

import com.staynest.entity.*;
import com.staynest.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Integration tests for {@link RentPaymentRepository}.
 *
 * Uses the H2 in-memory database with MySQL compatibility mode (test profile).
 * Flyway V4 migration is applied automatically before tests run.
 *
 * Covers:
 * - Persist and retrieve a rent payment record
 * - Query by tenant, PG, room, booking, status, and billing period
 * - Unique invoice constraint per tenant/month/year
 * - Payment update flow (pending -> paid)
 * - Overdue detection
 * - Aggregate KPI queries (sum paid, sum pending, counts)
 */
@SpringBootTest
@ActiveProfiles("test")
@Transactional
class RentPaymentRepositoryTests {

    @Autowired
    private RentPaymentRepository rentPaymentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PgPropertyRepository pgPropertyRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    // Shared test fixtures
    private User owner;
    private User tenant;
    private PgProperty property;
    private Room room;
    private Booking booking;

    @BeforeEach
    void setUp() {
        // Create owner
        owner = new User();
        owner.setName("Rent Owner");
        owner.setEmail("rent.owner@staynest.com");
        owner.setPassword("encodedpassword");
        owner.setPhone("+91 9800000001");
        owner.setRole(UserRole.OWNER);
        owner = userRepository.save(owner);

        // Create tenant
        tenant = new User();
        tenant.setName("Rent Tenant");
        tenant.setEmail("rent.tenant@staynest.com");
        tenant.setPassword("encodedpassword");
        tenant.setPhone("+91 9800000002");
        tenant.setRole(UserRole.TENANT);
        tenant = userRepository.save(tenant);

        // Create PG property
        property = new PgProperty();
        property.setName("Rent Test PG");
        property.setAddress("10 Rent Street");
        property.setCity("Mumbai");
        property.setState("Maharashtra");
        property.setPincode("400001");
        property.setGenderType("UNISEX");
        property.setOwner(owner);
        property = pgPropertyRepository.save(property);

        // Create room
        room = new Room();
        room.setPg(property);
        room.setRoomNumber("R-201");
        room.setFloor(2);
        room.setCapacity(2);
        room.setOccupiedBeds(1);
        room.setRent(BigDecimal.valueOf(9000.00));
        room.setSecurityDeposit(BigDecimal.valueOf(18000.00));
        room.setStatus(RoomStatus.PARTIALLY_OCCUPIED);
        room = roomRepository.save(room);

        // Create booking (required FK for rent_payments)
        booking = new Booking(
                tenant,
                room,
                property,
                LocalDate.now(),
                LocalDate.now().plusDays(1),
                BigDecimal.valueOf(9000.00),
                BigDecimal.valueOf(18000.00),
                BigDecimal.valueOf(27000.00)
        );
        booking.setStatus(BookingStatus.APPROVED);
        booking = bookingRepository.save(booking);
    }

    // ---- Helper to build a standard RentPayment ----

    private RentPayment buildInvoice(String month, int year, LocalDate dueDate) {
        BigDecimal rent = BigDecimal.valueOf(9000.00);
        BigDecimal maintenance = BigDecimal.valueOf(500.00);
        BigDecimal electricity = BigDecimal.valueOf(400.00);
        BigDecimal total = rent.add(maintenance).add(electricity);
        return new RentPayment(tenant, booking, property, room,
                month, year, rent, maintenance, electricity, total, dueDate);
    }

    // =====================================================================
    // Test 1: Persist and retrieve a basic invoice
    // =====================================================================

    @Test
    @DisplayName("Should persist and retrieve a rent payment with all fields (V4 schema)")
    void testCreateAndRetrieveRentPayment() {
        RentPayment invoice = buildInvoice("April", 2025, LocalDate.of(2025, 4, 5));

        RentPayment saved = rentPaymentRepository.save(invoice);

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getTenant().getEmail()).isEqualTo("rent.tenant@staynest.com");
        assertThat(saved.getBooking().getId()).isEqualTo(booking.getId());
        assertThat(saved.getPg().getName()).isEqualTo("Rent Test PG");
        assertThat(saved.getRoom().getRoomNumber()).isEqualTo("R-201");
        assertThat(saved.getBillingMonth()).isEqualTo("April");
        assertThat(saved.getBillingYear()).isEqualTo(2025);
        assertThat(saved.getRentAmount()).isEqualByComparingTo(BigDecimal.valueOf(9000.00));
        assertThat(saved.getMaintenanceAmount()).isEqualByComparingTo(BigDecimal.valueOf(500.00));
        assertThat(saved.getElectricityAmount()).isEqualByComparingTo(BigDecimal.valueOf(400.00));
        assertThat(saved.getTotalAmount()).isEqualByComparingTo(BigDecimal.valueOf(9900.00));
        assertThat(saved.getPaidAmount()).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(saved.getPendingAmount()).isEqualByComparingTo(BigDecimal.valueOf(9900.00));
        assertThat(saved.getDueDate()).isEqualTo(LocalDate.of(2025, 4, 5));
        assertThat(saved.getPaidDate()).isNull();
        assertThat(saved.getPaymentStatus()).isEqualTo(PaymentStatus.PENDING);
        assertThat(saved.getPaymentMethod()).isNull();
        assertThat(saved.getTransactionRef()).isNull();
        assertThat(saved.getCreatedAt()).isNotNull();
        assertThat(saved.getUpdatedAt()).isNotNull();
    }

    // =====================================================================
    // Test 2: Query by tenant ID
    // =====================================================================

    @Test
    @DisplayName("Should find rent payments by tenant ID")
    void testFindByTenantId() {
        rentPaymentRepository.save(buildInvoice("March", 2025, LocalDate.of(2025, 3, 5)));
        rentPaymentRepository.save(buildInvoice("April", 2025, LocalDate.of(2025, 4, 5)));

        List<RentPayment> results = rentPaymentRepository.findByTenantId(tenant.getId());

        assertThat(results).hasSize(2);
        assertThat(results).allMatch(r -> r.getTenant().getId().equals(tenant.getId()));
    }

    // =====================================================================
    // Test 3: Query by PG ID
    // =====================================================================

    @Test
    @DisplayName("Should find rent payments by PG ID")
    void testFindByPgId() {
        rentPaymentRepository.save(buildInvoice("May", 2025, LocalDate.of(2025, 5, 5)));

        List<RentPayment> results = rentPaymentRepository.findByPgId(property.getId());

        assertThat(results).hasSize(1);
        assertThat(results.get(0).getPg().getId()).isEqualTo(property.getId());
    }

    // =====================================================================
    // Test 4: Query by room ID
    // =====================================================================

    @Test
    @DisplayName("Should find rent payments by room ID")
    void testFindByRoomId() {
        rentPaymentRepository.save(buildInvoice("June", 2025, LocalDate.of(2025, 6, 5)));

        List<RentPayment> results = rentPaymentRepository.findByRoomId(room.getId());

        assertThat(results).hasSize(1);
        assertThat(results.get(0).getRoom().getRoomNumber()).isEqualTo("R-201");
    }

    // =====================================================================
    // Test 5: Query by booking ID
    // =====================================================================

    @Test
    @DisplayName("Should find rent payments by booking ID")
    void testFindByBookingId() {
        rentPaymentRepository.save(buildInvoice("July", 2025, LocalDate.of(2025, 7, 5)));

        List<RentPayment> results = rentPaymentRepository.findByBookingId(booking.getId());

        assertThat(results).hasSize(1);
        assertThat(results.get(0).getBooking().getId()).isEqualTo(booking.getId());
    }

    // =====================================================================
    // Test 6: Query by status
    // =====================================================================

    @Test
    @DisplayName("Should find rent payments by payment status")
    void testFindByPaymentStatus() {
        rentPaymentRepository.save(buildInvoice("August", 2025, LocalDate.of(2025, 8, 5)));

        List<RentPayment> pending = rentPaymentRepository.findByPaymentStatus(PaymentStatus.PENDING);

        assertThat(pending).isNotEmpty();
        assertThat(pending).allMatch(r -> r.getPaymentStatus() == PaymentStatus.PENDING);
    }

    // =====================================================================
    // Test 7: Unique invoice lookup by tenant + billing period
    // =====================================================================

    @Test
    @DisplayName("Should find unique invoice by tenant and billing period")
    void testFindByTenantIdAndBillingPeriod() {
        rentPaymentRepository.save(buildInvoice("September", 2025, LocalDate.of(2025, 9, 5)));

        Optional<RentPayment> found = rentPaymentRepository
                .findByTenantIdAndBillingPeriod(tenant.getId(), "September", 2025);

        assertThat(found).isPresent();
        assertThat(found.get().getBillingMonth()).isEqualTo("September");
        assertThat(found.get().getBillingYear()).isEqualTo(2025);
    }

    // =====================================================================
    // Test 8: Payment update flow (PENDING -> PAID)
    // =====================================================================

    @Test
    @DisplayName("Should update payment from PENDING to PAID with transaction reference")
    void testPaymentUpdateFlow() {
        RentPayment invoice = buildInvoice("October", 2025, LocalDate.of(2025, 10, 5));
        RentPayment saved = rentPaymentRepository.save(invoice);

        assertThat(saved.getPaymentStatus()).isEqualTo(PaymentStatus.PENDING);

        // Simulate payment
        saved.setPaymentStatus(PaymentStatus.PAID);
        saved.setPaidAmount(saved.getTotalAmount());
        saved.setPendingAmount(BigDecimal.ZERO);
        saved.setPaidDate(LocalDate.now());
        saved.setPaymentMethod(PaymentMethod.UPI);
        saved.setTransactionRef("UPI/123456789012/AXIS");

        RentPayment paid = rentPaymentRepository.save(saved);

        assertThat(paid.getPaymentStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(paid.getPaidAmount()).isEqualByComparingTo(BigDecimal.valueOf(9900.00));
        assertThat(paid.getPendingAmount()).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(paid.getPaidDate()).isEqualTo(LocalDate.now());
        assertThat(paid.getPaymentMethod()).isEqualTo(PaymentMethod.UPI);
        assertThat(paid.getTransactionRef()).isEqualTo("UPI/123456789012/AXIS");
    }

    // =====================================================================
    // Test 9: All PaymentMethod enum values are accepted
    // =====================================================================

    @Test
    @DisplayName("Should accept all payment method enum values")
    void testAllPaymentMethods() {
        RentPayment invoice = buildInvoice("November", 2025, LocalDate.of(2025, 11, 5));
        RentPayment saved = rentPaymentRepository.save(invoice);

        for (PaymentMethod method : PaymentMethod.values()) {
            saved.setPaymentMethod(method);
            RentPayment updated = rentPaymentRepository.save(saved);
            assertThat(updated.getPaymentMethod()).isEqualTo(method);
        }
    }

    // =====================================================================
    // Test 10: Overdue detection
    // =====================================================================

    @Test
    @DisplayName("Should detect overdue payments (past due date and not fully paid)")
    void testOverdueDetection() {
        // Due in the past, still PENDING
        RentPayment overdue = buildInvoice("January", 2025, LocalDate.of(2025, 1, 5));
        rentPaymentRepository.save(overdue);

        // Due in the future (not overdue)
        RentPayment future = buildInvoice("February", 2026, LocalDate.now().plusDays(30));
        rentPaymentRepository.save(future);

        List<RentPayment> overdueList = rentPaymentRepository.findOverduePayments(LocalDate.now());

        assertThat(overdueList).isNotEmpty();
        assertThat(overdueList).allMatch(r -> r.getDueDate().isBefore(LocalDate.now()));
        assertThat(overdueList).allMatch(r ->
                r.getPaymentStatus() == PaymentStatus.PENDING ||
                r.getPaymentStatus() == PaymentStatus.PARTIALLY_PAID);
    }

    // =====================================================================
    // Test 11: Billing period query
    // =====================================================================

    @Test
    @DisplayName("Should query rent payments by billing year and month")
    void testFindByBillingPeriod() {
        rentPaymentRepository.save(buildInvoice("March", 2025, LocalDate.of(2025, 3, 5)));

        List<RentPayment> results = rentPaymentRepository.findByBillingPeriod(2025, "March");

        assertThat(results).isNotEmpty();
        assertThat(results).allMatch(r -> r.getBillingYear() == 2025 && r.getBillingMonth().equals("March"));
    }

    // =====================================================================
    // Test 12: Aggregate KPI — total paid and pending
    // =====================================================================

    @Test
    @DisplayName("Should aggregate total paid and pending amounts globally")
    void testAggregateAmounts() {
        RentPayment invoice = buildInvoice("April", 2025, LocalDate.of(2025, 4, 5));
        RentPayment saved = rentPaymentRepository.save(invoice);

        // Partially pay
        saved.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        saved.setPaidAmount(BigDecimal.valueOf(5000.00));
        saved.setPendingAmount(BigDecimal.valueOf(4900.00));
        rentPaymentRepository.save(saved);

        BigDecimal totalPaid = rentPaymentRepository.sumTotalPaidAmount();
        BigDecimal totalPending = rentPaymentRepository.sumTotalPendingAmount();

        assertThat(totalPaid).isGreaterThan(BigDecimal.ZERO);
        assertThat(totalPending).isGreaterThan(BigDecimal.ZERO);
    }

    // =====================================================================
    // Test 13: Count helpers
    // =====================================================================

    @Test
    @DisplayName("Should count rent payments by status and by tenant")
    void testCountHelpers() {
        rentPaymentRepository.save(buildInvoice("May", 2025, LocalDate.of(2025, 5, 5)));
        rentPaymentRepository.save(buildInvoice("June", 2025, LocalDate.of(2025, 6, 5)));

        long pendingCount = rentPaymentRepository.countByPaymentStatus(PaymentStatus.PENDING);
        long tenantCount  = rentPaymentRepository.countByTenantId(tenant.getId());
        long pgCount      = rentPaymentRepository.countByPgId(property.getId());

        assertThat(pendingCount).isGreaterThanOrEqualTo(2);
        assertThat(tenantCount).isGreaterThanOrEqualTo(2);
        assertThat(pgCount).isGreaterThanOrEqualTo(2);
    }

    // =====================================================================
    // Test 14: Find by tenant ID and status
    // =====================================================================

    @Test
    @DisplayName("Should filter rent payments by tenant ID and status")
    void testFindByTenantIdAndStatus() {
        rentPaymentRepository.save(buildInvoice("July", 2025, LocalDate.of(2025, 7, 5)));

        List<RentPayment> results = rentPaymentRepository
                .findByTenantIdAndStatus(tenant.getId(), PaymentStatus.PENDING);

        assertThat(results).isNotEmpty();
        assertThat(results).allMatch(r -> r.getPaymentStatus() == PaymentStatus.PENDING);
        assertThat(results).allMatch(r -> r.getTenant().getId().equals(tenant.getId()));
    }

    // =====================================================================
    // Test 15: All PaymentStatus enum values persist correctly
    // =====================================================================

    @Test
    @DisplayName("Should persist and retrieve all PaymentStatus enum values")
    void testAllPaymentStatusValues() {
        // We need separate invoices for each status (unique constraint per tenant/month/year)
        String[] months = {"Feb", "Mar", "Apr", "May"};
        PaymentStatus[] statuses = PaymentStatus.values();

        for (int i = 0; i < statuses.length; i++) {
            // Create a second tenant for each to avoid unique constraint across tests
            User extraTenant = new User();
            extraTenant.setName("Status Tenant " + i);
            extraTenant.setEmail("status.tenant" + i + "@staynest.com");
            extraTenant.setPassword("encodedpassword");
            extraTenant.setPhone("+91 980000100" + i);
            extraTenant.setRole(UserRole.TENANT);
            extraTenant = userRepository.save(extraTenant);

            Booking extraBooking = new Booking(extraTenant, room, property,
                    LocalDate.now(), LocalDate.now().plusDays(1),
                    BigDecimal.valueOf(9000), BigDecimal.valueOf(18000), BigDecimal.valueOf(27000));
            extraBooking.setStatus(BookingStatus.APPROVED);
            extraBooking = bookingRepository.save(extraBooking);

            BigDecimal rent = BigDecimal.valueOf(9000.00);
            BigDecimal maint = BigDecimal.valueOf(500.00);
            BigDecimal elec = BigDecimal.valueOf(400.00);
            BigDecimal total = rent.add(maint).add(elec);

            RentPayment rp = new RentPayment(extraTenant, extraBooking, property, room,
                    months[i], 2025, rent, maint, elec, total, LocalDate.of(2025, 3, 5));
            rp.setPaymentStatus(statuses[i]);
            RentPayment saved = rentPaymentRepository.save(rp);

            assertThat(saved.getPaymentStatus()).isEqualTo(statuses[i]);
        }
    }
}
