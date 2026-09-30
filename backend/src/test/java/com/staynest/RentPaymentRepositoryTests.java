package com.staynest;

import com.staynest.entity.*;
import com.staynest.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
public class RentPaymentRepositoryTests {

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

    private User owner;
    private User tenant;
    private PgProperty pg;
    private Room room;
    private Booking booking;

    @BeforeEach
    void setUp() {
        rentPaymentRepository.deleteAll();
        bookingRepository.deleteAll();
        roomRepository.deleteAll();
        pgPropertyRepository.deleteAll();
        userRepository.deleteAll();

        owner = userRepository.save(new User("Owner", "owner@test.com", "pass", "12345", UserRole.OWNER));
        tenant = userRepository.save(new User("Tenant", "tenant@test.com", "pass", "67890", UserRole.TENANT));

        pg = new PgProperty();
        pg.setOwner(owner);
        pg.setName("Test PG");
        pg.setAddress("Street 1");
        pg.setCity("Pune");
        pg.setState("MH");
        pg.setPincode("411001");
        pg.setGenderType("UNISEX");
        pg = pgPropertyRepository.save(pg);

        room = new Room();
        room.setPg(pg);
        room.setRoomNumber("101");
        room.setFloor(1);
        room.setCapacity(2);
        room.setRent(new BigDecimal("8000.00"));
        room.setStatus(RoomStatus.AVAILABLE);
        room = roomRepository.save(room);

        booking = new Booking();
        booking.setTenant(tenant);
        booking.setPg(pg);
        booking.setRoom(room);
        booking.setMonthlyRent(new BigDecimal("8000.00"));
        booking.setSecurityDeposit(new BigDecimal("15000.00"));
        booking.setTotalAmount(new BigDecimal("23000.00"));
        booking.setStatus(BookingStatus.APPROVED);
        booking = bookingRepository.save(booking);
    }

    private RentPayment createSamplePayment(String invoiceNo, int month, int year, PaymentStatus status) {
        RentPayment p = new RentPayment();
        p.setInvoiceNumber(invoiceNo);
        p.setTenant(tenant);
        p.setBooking(booking);
        p.setPg(pg);
        p.setRoom(room);
        p.setBillingMonth(month);
        p.setBillingYear(year);
        p.setRentAmount(new BigDecimal("8000.00"));
        p.setMaintenanceAmount(new BigDecimal("500.00"));
        p.setElectricityAmount(new BigDecimal("300.00"));
        p.setTotalAmount(new BigDecimal("8800.00"));
        p.setPaidAmount(BigDecimal.ZERO);
        p.setPendingAmount(new BigDecimal("8800.00"));
        p.setDueDate(LocalDate.now().plusDays(5));
        p.setStatus(status);
        return rentPaymentRepository.save(p);
    }

    @Test
    void testSaveRentPayment() {
        RentPayment p = createSamplePayment("INV-001", 1, 2025, PaymentStatus.PENDING);
        assertNotNull(p.getId());
        assertEquals("INV-001", p.getInvoiceNumber());
    }

    @Test
    void testFindByTenantId() {
        createSamplePayment("INV-001", 1, 2025, PaymentStatus.PENDING);
        List<RentPayment> list = rentPaymentRepository.findByTenantId(tenant.getId());
        assertEquals(1, list.size());
    }

    @Test
    void testFindByTenantEmail() {
        createSamplePayment("INV-001", 1, 2025, PaymentStatus.PENDING);
        List<RentPayment> list = rentPaymentRepository.findByTenantEmail(tenant.getEmail());
        assertEquals(1, list.size());
    }

    @Test
    void testFindByPgId() {
        createSamplePayment("INV-001", 1, 2025, PaymentStatus.PENDING);
        List<RentPayment> list = rentPaymentRepository.findByPgId(pg.getId());
        assertEquals(1, list.size());
    }

    @Test
    void testFindByPgIdIn() {
        createSamplePayment("INV-001", 1, 2025, PaymentStatus.PENDING);
        List<RentPayment> list = rentPaymentRepository.findByPgIdIn(Collections.singletonList(pg.getId()));
        assertEquals(1, list.size());
    }

    @Test
    void testFindByRoomId() {
        createSamplePayment("INV-001", 1, 2025, PaymentStatus.PENDING);
        List<RentPayment> list = rentPaymentRepository.findByRoomId(room.getId());
        assertEquals(1, list.size());
    }

    @Test
    void testFindByBookingId() {
        createSamplePayment("INV-001", 1, 2025, PaymentStatus.PENDING);
        List<RentPayment> list = rentPaymentRepository.findByBookingId(booking.getId());
        assertEquals(1, list.size());
    }

    @Test
    void testFindByStatus() {
        createSamplePayment("INV-001", 1, 2025, PaymentStatus.PENDING);
        createSamplePayment("INV-002", 2, 2025, PaymentStatus.PAID);
        List<RentPayment> list = rentPaymentRepository.findByStatus(PaymentStatus.PENDING);
        assertEquals(1, list.size());
        assertEquals("INV-001", list.get(0).getInvoiceNumber());
    }

    @Test
    void testFindByBillingMonthAndBillingYear() {
        createSamplePayment("INV-001", 3, 2025, PaymentStatus.PENDING);
        List<RentPayment> list = rentPaymentRepository.findByBillingMonthAndBillingYear(3, 2025);
        assertEquals(1, list.size());
    }

    @Test
    void testFindByTenantIdAndBillingMonthAndBillingYear() {
        createSamplePayment("INV-001", 4, 2025, PaymentStatus.PENDING);
        Optional<RentPayment> opt = rentPaymentRepository.findByTenantIdAndBillingMonthAndBillingYear(tenant.getId(), 4, 2025);
        assertTrue(opt.isPresent());
        assertEquals("INV-001", opt.get().getInvoiceNumber());
    }

    @Test
    void testExistsByTenantIdAndBillingMonthAndBillingYear() {
        createSamplePayment("INV-001", 5, 2025, PaymentStatus.PENDING);
        assertTrue(rentPaymentRepository.existsByTenantIdAndBillingMonthAndBillingYear(tenant.getId(), 5, 2025));
        assertFalse(rentPaymentRepository.existsByTenantIdAndBillingMonthAndBillingYear(tenant.getId(), 6, 2025));
    }

    @Test
    void testFindByInvoiceNumber() {
        createSamplePayment("INV-007", 7, 2025, PaymentStatus.PENDING);
        Optional<RentPayment> opt = rentPaymentRepository.findByInvoiceNumber("INV-007");
        assertTrue(opt.isPresent());
    }

    @Test
    void testExistsByInvoiceNumber() {
        createSamplePayment("INV-008", 8, 2025, PaymentStatus.PENDING);
        assertTrue(rentPaymentRepository.existsByInvoiceNumber("INV-008"));
        assertFalse(rentPaymentRepository.existsByInvoiceNumber("INV-999"));
    }

    @Test
    void testDeleteRentPayment() {
        RentPayment p = createSamplePayment("INV-009", 9, 2025, PaymentStatus.PENDING);
        rentPaymentRepository.delete(p);
        assertFalse(rentPaymentRepository.existsById(p.getId()));
    }

    @Test
    void testUpdatePaidAmountAndStatus() {
        RentPayment p = createSamplePayment("INV-010", 10, 2025, PaymentStatus.PENDING);
        p.setPaidAmount(new BigDecimal("4000.00"));
        p.setPendingAmount(new BigDecimal("4800.00"));
        p.setStatus(PaymentStatus.PARTIALLY_PAID);
        RentPayment updated = rentPaymentRepository.save(p);
        assertEquals(PaymentStatus.PARTIALLY_PAID, updated.getStatus());
        assertEquals(new BigDecimal("4000.00"), updated.getPaidAmount());
    }
}
