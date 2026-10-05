package com.staynest.config;

import com.staynest.entity.*;
import com.staynest.repository.PgPropertyRepository;
import com.staynest.repository.RoomRepository;
import com.staynest.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Seeds demo users, PGs and rooms with well-known passwords. Never let this run
 * against a real deployment: activate the "prod" profile to switch it off.
 */
@Component
@Profile("!prod")
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PgPropertyRepository pgRepository;
    private final RoomRepository roomRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           PgPropertyRepository pgRepository,
                           RoomRepository roomRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.pgRepository = pgRepository;
        this.roomRepository = roomRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Seed demo users
        User admin = seedUserIfNotExists("Rajesh Singhania", "admin@staynest.com", "Admin@123", "+91 98230 11223", UserRole.ADMIN);
        User owner1 = seedUserIfNotExists("Rajesh Sharma", "owner@staynest.com", "Owner@123", "+91 98221 44556", UserRole.OWNER);
        User owner2 = seedUserIfNotExists("Sunita Deshmukh", "owner2@staynest.com", "Owner2@123", "+91 98330 99881", UserRole.OWNER);
        User tenant = seedUserIfNotExists("Rahul Patil", "tenant@staynest.com", "Tenant@123", "+91 91234 56789", UserRole.TENANT);
        User security = seedUserIfNotExists("Santosh Shinde", "security@staynest.com", "Security@123", "+91 97654 32109", UserRole.SECURITY);

        // 2. Seed demo PGs
        PgProperty sunrise = seedPgIfNotExists(
                owner1,
                "Sunrise Residency",
                "Modern, fully furnished PG accommodation in prime Kothrud. Features 3-tier security, hi-speed Wi-Fi 200 Mbps, 3-time nutritious home-style meals, daily housekeeping, study rooms, gym access, and power backup.",
                "Plot 42, Mayur Colony, Near MIT World Peace University",
                "Pune",
                "Maharashtra",
                "411038",
                "MALE",
                "WiFi,AC,TV,Washing Machine,Parking,Power Backup,CCTV,Security,Food,Housekeeping",
                "Premium Executive & Student Living near MIT College",
                "+91 98221 44556",
                "Gate closes at 10:30 PM\nVisitors allowed in lounge between 9:00 AM - 7:30 PM\nNo smoking or alcohol on premises",
                "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop&q=80,https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80",
                "10:00 AM",
                "11:00 AM"
        );

        PgProperty urbanNest = seedPgIfNotExists(
                owner1,
                "Urban Nest PG",
                "Designed specifically for Hinjewadi & Wakad IT professionals. High-speed fiber internet, ergonomic workstations, gaming zone, pantry with coffee vending, biometric security, and dedicated gym.",
                "Survey No. 88, Datta Mandir Road",
                "Pune",
                "Maharashtra",
                "411057",
                "UNISEX",
                "WiFi,AC,TV,Washing Machine,Parking,Power Backup,CCTV,Security,Housekeeping",
                "Modern Coliving Spaces for Tech Professionals",
                "+91 98221 44556",
                "24x7 entry with biometric access card\nNon-resident guests require entry pass at reception",
                "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80,https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop&q=80",
                "11:00 AM",
                "12:00 PM"
        );

        PgProperty greenView = seedPgIfNotExists(
                owner2,
                "Green View Residence",
                "Gated female-only residency with dedicated lady wardens, biometric access, nutritious home-cooked meals, rooftop garden, yoga terrace, and regular doctor visits.",
                "Lane 7, Pancard Club Road",
                "Pune",
                "Maharashtra",
                "411045",
                "FEMALE",
                "WiFi,AC,TV,Washing Machine,Power Backup,CCTV,Security,Food,Housekeeping",
                "Peaceful Luxury Living for Women Professionals & Students",
                "+91 98330 99881",
                "Gate closes at 10:00 PM\nMale visitors allowed only in designated visitor lobby",
                "https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?w=800&auto=format&fit=crop&q=80,https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&auto=format&fit=crop&q=80",
                "09:00 AM",
                "11:00 AM"
        );

        // 3. Seed demo rooms for Sunrise Residency
        if (sunrise != null) {
            seedRoomIfNotExists(sunrise, "A-203", 2, 2, 1, new BigDecimal("8000.00"), RoomStatus.PARTIALLY_OCCUPIED, "double", new BigDecimal("15000.00"), "Attached Washroom,High-Speed Wi-Fi,Balcony,Study Desk", "Spacious double sharing room with balcony.");
            seedRoomIfNotExists(sunrise, "A-101", 1, 1, 0, new BigDecimal("12000.00"), RoomStatus.AVAILABLE, "single", new BigDecimal("20000.00"), "Attached Washroom,AC,High-Speed Wi-Fi", "Executive single room with air conditioning.");
            seedRoomIfNotExists(sunrise, "B-302", 3, 3, 3, new BigDecimal("7000.00"), RoomStatus.OCCUPIED, "triple", new BigDecimal("12000.00"), "High-Speed Wi-Fi,Geyser,Study Desk", "Comfortable triple sharing room.");
            seedRoomIfNotExists(sunrise, "C-104", 1, 2, 0, new BigDecimal("8500.00"), RoomStatus.MAINTENANCE, "double", new BigDecimal("15000.00"), "Attached Washroom,Geyser", "Room currently undergoing seasonal maintenance repaint.");
        }

        // Seed demo rooms for Urban Nest PG
        if (urbanNest != null) {
            seedRoomIfNotExists(urbanNest, "U-101", 1, 2, 1, new BigDecimal("8500.00"), RoomStatus.PARTIALLY_OCCUPIED, "double", new BigDecimal("15000.00"), "Attached Washroom,High-Speed Wi-Fi", "Modern double sharing room with work desk.");
            seedRoomIfNotExists(urbanNest, "U-102", 1, 1, 0, new BigDecimal("13000.00"), RoomStatus.AVAILABLE, "single", new BigDecimal("22000.00"), "Attached Washroom,AC,Balcony", "Premium studio room with private balcony.");
        }

        // Seed demo rooms for Green View Residence
        if (greenView != null) {
            seedRoomIfNotExists(greenView, "G-201", 2, 2, 0, new BigDecimal("9000.00"), RoomStatus.AVAILABLE, "double", new BigDecimal("16000.00"), "Attached Washroom,High-Speed Wi-Fi,Balcony", "Bright airy twin room facing botanical garden.");
        }
    }

    private User seedUserIfNotExists(String name, String email, String rawPassword, String phone, UserRole role) {
        String normalizedEmail = email.trim().toLowerCase();
        return userRepository.findByEmail(normalizedEmail).orElseGet(() -> {
            User user = new User(
                    name,
                    normalizedEmail,
                    passwordEncoder.encode(rawPassword),
                    phone,
                    role
            );
            User saved = userRepository.save(user);
            logger.info("Seeded demo user with BCrypt password: {} ({})", normalizedEmail, role);
            return saved;
        });
    }

    private PgProperty seedPgIfNotExists(User owner, String name, String description, String address,
                                        String city, String state, String pincode, String genderType,
                                        String amenities, String tagline, String contactNumber,
                                        String rules, String images, String checkInTime, String checkOutTime) {
        List<PgProperty> existing = pgRepository.findByCityIgnoreCase(city);
        for (PgProperty p : existing) {
            if (p.getName().equalsIgnoreCase(name.trim())) {
                return p;
            }
        }

        PgProperty pg = new PgProperty();
        pg.setOwner(owner);
        pg.setName(name.trim());
        pg.setDescription(description);
        pg.setAddress(address.trim());
        pg.setCity(city.trim());
        pg.setState(state.trim());
        pg.setPincode(pincode.trim());
        pg.setGenderType(genderType.trim().toUpperCase());
        pg.setAmenities(amenities);
        pg.setTagline(tagline);
        pg.setContactNumber(contactNumber);
        pg.setRules(rules);
        pg.setImages(images);
        pg.setCheckInTime(checkInTime);
        pg.setCheckOutTime(checkOutTime);
        pg.setStatus("ACTIVE");

        PgProperty saved = pgRepository.save(pg);
        logger.info("Seeded demo PG property: {} (Owner: {})", saved.getName(), owner.getEmail());
        return saved;
    }

    private void seedRoomIfNotExists(PgProperty pg, String roomNumber, int floor, int capacity,
                                    int occupiedBeds, BigDecimal rent, RoomStatus status,
                                    String type, BigDecimal securityDeposit, String amenities, String description) {
        if (!roomRepository.existsByPgIdAndRoomNumber(pg.getId(), roomNumber)) {
            Room room = new Room();
            room.setPg(pg);
            room.setRoomNumber(roomNumber);
            room.setFloor(floor);
            room.setCapacity(capacity);
            room.setOccupiedBeds(occupiedBeds);
            room.setRent(rent);
            room.setStatus(status);
            room.setType(type);
            room.setSecurityDeposit(securityDeposit);
            room.setAmenities(amenities);
            room.setDescription(description);

            roomRepository.save(room);
            logger.info("Seeded room {} in PG {} with status {}", roomNumber, pg.getName(), status);
        }
    }
}
