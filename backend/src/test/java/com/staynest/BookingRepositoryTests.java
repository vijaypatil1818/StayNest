package com.staynest;

import com.staynest.entity.*;
import com.staynest.repository.BookingRepository;
import com.staynest.repository.PgPropertyRepository;
import com.staynest.repository.RoomRepository;
import com.staynest.repository.UserRepository;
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

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class BookingRepositoryTests {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PgPropertyRepository pgPropertyRepository;

    @Autowired
    private RoomRepository roomRepository;

    private User owner;
    private User tenant;
    private PgProperty property;
    private Room room;

    @BeforeEach
    void setUp() {
        // Create an owner
        owner = new User();
        owner.setName("Property Owner");
        owner.setEmail("owner.test@staynest.com");
        owner.setPassword("encodedpassword");
        owner.setPhone("+91 9876543210");
        owner.setRole(UserRole.OWNER);
        owner = userRepository.save(owner);

        // Create a tenant
        tenant = new User();
        tenant.setName("Test Tenant");
        tenant.setEmail("tenant.test@staynest.com");
        tenant.setPassword("encodedpassword");
        tenant.setPhone("+91 9123456780");
        tenant.setRole(UserRole.TENANT);
        tenant = userRepository.save(tenant);

        // Create a PG property
        property = new PgProperty();
        property.setName("Test PG Heights");
        property.setAddress("42 College Road");
        property.setCity("Pune");
        property.setState("Maharashtra");
        property.setPincode("411038");
        property.setGenderType("UNISEX");
        property.setOwner(owner);
        property = pgPropertyRepository.save(property);

        // Create a Room
        room = new Room();
        room.setPg(property);
        room.setRoomNumber("B-101");
        room.setFloor(1);
        room.setCapacity(2);
        room.setOccupiedBeds(0);
        room.setRent(BigDecimal.valueOf(8500.00));
        room.setSecurityDeposit(BigDecimal.valueOf(15000.00));
        room.setStatus(RoomStatus.AVAILABLE);
        room = roomRepository.save(room);
    }

    @Test
    @DisplayName("Should successfully persist and retrieve a booking with Flyway V3 schema")
    void testCreateAndRetrieveBooking() {
        Booking booking = new Booking(
                tenant,
                room,
                property,
                LocalDate.now(),
                LocalDate.now().plusDays(7),
                BigDecimal.valueOf(8500.00),
                BigDecimal.valueOf(15000.00),
                BigDecimal.valueOf(23500.00)
        );
        booking.setStatus(BookingStatus.PENDING);

        Booking saved = bookingRepository.save(booking);

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getStatus()).isEqualTo(BookingStatus.PENDING);
        assertThat(saved.getTenant().getEmail()).isEqualTo("tenant.test@staynest.com");
        assertThat(saved.getRoom().getRoomNumber()).isEqualTo("B-101");
        assertThat(saved.getPg().getName()).isEqualTo("Test PG Heights");
        assertThat(saved.getMonthlyRent()).isEqualByComparingTo(BigDecimal.valueOf(8500.00));
        assertThat(saved.getSecurityDeposit()).isEqualByComparingTo(BigDecimal.valueOf(15000.00));
        assertThat(saved.getTotalAmount()).isEqualByComparingTo(BigDecimal.valueOf(23500.00));
        assertThat(saved.getCreatedAt()).isNotNull();
        assertThat(saved.getUpdatedAt()).isNotNull();
    }

    @Test
    @DisplayName("Should query bookings by tenant, pg, room, and status")
    void testQueryBookingsByRelations() {
        Booking booking1 = new Booking(
                tenant,
                room,
                property,
                LocalDate.now(),
                LocalDate.now().plusDays(5),
                BigDecimal.valueOf(8500.00),
                BigDecimal.valueOf(15000.00),
                BigDecimal.valueOf(23500.00)
        );
        booking1.setStatus(BookingStatus.PENDING);
        bookingRepository.save(booking1);

        List<Booking> tenantBookings = bookingRepository.findByTenantId(tenant.getId());
        assertThat(tenantBookings).hasSize(1);

        List<Booking> pgBookings = bookingRepository.findByPgId(property.getId());
        assertThat(pgBookings).hasSize(1);

        List<Booking> roomBookings = bookingRepository.findByRoomId(room.getId());
        assertThat(roomBookings).hasSize(1);

        List<Booking> pendingBookings = bookingRepository.findByStatus(BookingStatus.PENDING);
        assertThat(pendingBookings).isNotEmpty();

        long count = bookingRepository.countByPgId(property.getId());
        assertThat(count).isEqualTo(1L);
    }

    @Test
    @DisplayName("Should update booking status through lifecycle states")
    void testUpdateBookingStatusLifecycle() {
        Booking booking = new Booking(
                tenant,
                room,
                property,
                LocalDate.now(),
                LocalDate.now().plusDays(3),
                BigDecimal.valueOf(8500.00),
                BigDecimal.valueOf(15000.00),
                BigDecimal.valueOf(23500.00)
        );
        Booking saved = bookingRepository.save(booking);

        // Approve booking
        saved.setStatus(BookingStatus.APPROVED);
        Booking approved = bookingRepository.save(saved);
        assertThat(approved.getStatus()).isEqualTo(BookingStatus.APPROVED);

        // Complete booking
        approved.setStatus(BookingStatus.COMPLETED);
        Booking completed = bookingRepository.save(approved);
        assertThat(completed.getStatus()).isEqualTo(BookingStatus.COMPLETED);
    }
}
