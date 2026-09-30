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
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
public class BookingRepositoryTests {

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
    private PgProperty pg;
    private Room room;

    @BeforeEach
    void setUp() {
        bookingRepository.deleteAll();
        roomRepository.deleteAll();
        pgPropertyRepository.deleteAll();
        userRepository.deleteAll();

        owner = userRepository.save(new User("Owner", "owner@bkgtest.com", "pass", "123", UserRole.OWNER));
        tenant = userRepository.save(new User("Tenant", "tenant@bkgtest.com", "pass", "456", UserRole.TENANT));

        pg = new PgProperty();
        pg.setOwner(owner);
        pg.setName("Booking PG");
        pg.setAddress("Addr");
        pg.setCity("Pune");
        pg.setState("MH");
        pg.setPincode("411001");
        pg.setGenderType("MALE");
        pg = pgPropertyRepository.save(pg);

        room = new Room();
        room.setPg(pg);
        room.setRoomNumber("101");
        room.setFloor(1);
        room.setCapacity(2);
        room.setRent(new BigDecimal("7000.00"));
        room.setStatus(RoomStatus.AVAILABLE);
        room = roomRepository.save(room);
    }

    @Test
    void testSaveAndFindBooking() {
        Booking b = new Booking();
        b.setTenant(tenant);
        b.setPg(pg);
        b.setRoom(room);
        b.setMonthlyRent(new BigDecimal("7000.00"));
        b.setSecurityDeposit(new BigDecimal("14000.00"));
        b.setTotalAmount(new BigDecimal("21000.00"));
        b.setStatus(BookingStatus.PENDING);
        b.setMoveInDate(LocalDate.now().plusDays(2));

        Booking saved = bookingRepository.save(b);
        assertNotNull(saved.getId());

        List<Booking> byTenant = bookingRepository.findByTenantId(tenant.getId());
        assertEquals(1, byTenant.size());
    }

    @Test
    void testFindByPgIdAndStatus() {
        Booking b = new Booking();
        b.setTenant(tenant);
        b.setPg(pg);
        b.setRoom(room);
        b.setMonthlyRent(new BigDecimal("7000.00"));
        b.setSecurityDeposit(new BigDecimal("14000.00"));
        b.setTotalAmount(new BigDecimal("21000.00"));
        b.setStatus(BookingStatus.APPROVED);
        bookingRepository.save(b);

        List<Booking> list = bookingRepository.findByStatus(BookingStatus.APPROVED);
        assertEquals(1, list.size());
    }
}
