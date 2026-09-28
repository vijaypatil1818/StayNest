package com.staynest.service;

import com.staynest.dto.PgRequest;
import com.staynest.dto.PgResponse;
import com.staynest.entity.PgProperty;
import com.staynest.entity.User;
import com.staynest.entity.UserRole;
import com.staynest.exception.ResourceNotFoundException;
import com.staynest.repository.PgPropertyRepository;
import com.staynest.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class PgService {

    private final PgPropertyRepository pgRepository;
    private final UserRepository userRepository;

    public PgService(PgPropertyRepository pgRepository, UserRepository userRepository) {
        this.pgRepository = pgRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<PgResponse> getAllPgs(String city, String genderType, String search, Long ownerId) {
        List<PgProperty> properties = pgRepository.findAll();

        return properties.stream()
                .filter(pg -> {
                    if (city != null && !city.isBlank() && !city.equalsIgnoreCase("all")) {
                        if (!pg.getCity().equalsIgnoreCase(city.trim())) {
                            return false;
                        }
                    }
                    if (genderType != null && !genderType.isBlank() && !genderType.equalsIgnoreCase("all")) {
                        if (!pg.getGenderType().equalsIgnoreCase(genderType.trim())) {
                            return false;
                        }
                    }
                    if (ownerId != null) {
                        if (pg.getOwner() == null || !pg.getOwner().getId().equals(ownerId)) {
                            return false;
                        }
                    }
                    if (search != null && !search.isBlank()) {
                        String q = search.trim().toLowerCase(Locale.ROOT);
                        boolean matchesName = pg.getName() != null && pg.getName().toLowerCase(Locale.ROOT).contains(q);
                        boolean matchesAddress = pg.getAddress() != null && pg.getAddress().toLowerCase(Locale.ROOT).contains(q);
                        boolean matchesCity = pg.getCity() != null && pg.getCity().toLowerCase(Locale.ROOT).contains(q);
                        if (!matchesName && !matchesAddress && !matchesCity) {
                            return false;
                        }
                    }
                    return true;
                })
                .map(PgResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public PgResponse getPgById(Long id) {
        PgProperty pg = pgRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PG property not found with id: " + id));
        return PgResponse.fromEntity(pg);
    }

    @Transactional
    public PgResponse createPg(PgRequest request, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found: " + currentUserEmail));

        // Determine property owner
        User propertyOwner = currentUser;
        if (currentUser.getRole() == UserRole.ADMIN && request.getOwnerId() != null) {
            propertyOwner = userRepository.findById(request.getOwnerId())
                    .orElse(currentUser);
        }

        String normalizedGender = normalizeGenderType(request.getGenderType());

        PgProperty pg = new PgProperty();
        pg.setOwner(propertyOwner);
        pg.setName(request.getName().trim());
        pg.setDescription(request.getDescription());
        pg.setAddress(request.getAddress().trim());
        pg.setCity(request.getCity().trim());
        pg.setState(request.getState().trim());
        pg.setPincode(request.getPincode().trim());
        pg.setGenderType(normalizedGender);

        if (request.getAmenities() != null && !request.getAmenities().isEmpty()) {
            pg.setAmenities(String.join(",", request.getAmenities()));
        }
        pg.setTagline(request.getTagline());
        pg.setContactNumber(request.getContactNumber() != null ? request.getContactNumber() : propertyOwner.getPhone());
        if (request.getRules() != null && !request.getRules().isEmpty()) {
            pg.setRules(String.join("\n", request.getRules()));
        }
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            pg.setImages(String.join(",", request.getImages()));
        }
        pg.setCheckInTime(request.getCheckInTime() != null ? request.getCheckInTime() : "10:00 AM");
        pg.setCheckOutTime(request.getCheckOutTime() != null ? request.getCheckOutTime() : "11:00 AM");
        pg.setStatus(request.getStatus() != null ? request.getStatus() : "ACTIVE");

        PgProperty saved = pgRepository.save(pg);
        return PgResponse.fromEntity(saved);
    }

    @Transactional
    public PgResponse updatePg(Long id, PgRequest request, String currentUserEmail) {
        PgProperty pg = pgRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PG property not found with id: " + id));

        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found: " + currentUserEmail));

        // Verify Ownership: ADMIN can edit any PG; OWNER can only edit their own
        if (currentUser.getRole() != UserRole.ADMIN) {
            if (pg.getOwner() == null || !pg.getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to modify this PG property");
            }
        }

        pg.setName(request.getName().trim());
        pg.setDescription(request.getDescription());
        pg.setAddress(request.getAddress().trim());
        pg.setCity(request.getCity().trim());
        pg.setState(request.getState().trim());
        pg.setPincode(request.getPincode().trim());
        if (request.getGenderType() != null && !request.getGenderType().isBlank()) {
            pg.setGenderType(normalizeGenderType(request.getGenderType()));
        }
        if (request.getAmenities() != null) {
            pg.setAmenities(String.join(",", request.getAmenities()));
        }
        if (request.getTagline() != null) pg.setTagline(request.getTagline());
        if (request.getContactNumber() != null) pg.setContactNumber(request.getContactNumber());
        if (request.getRules() != null) pg.setRules(String.join("\n", request.getRules()));
        if (request.getImages() != null) pg.setImages(String.join(",", request.getImages()));
        if (request.getCheckInTime() != null) pg.setCheckInTime(request.getCheckInTime());
        if (request.getCheckOutTime() != null) pg.setCheckOutTime(request.getCheckOutTime());
        if (request.getStatus() != null) pg.setStatus(request.getStatus());

        PgProperty updated = pgRepository.save(pg);
        return PgResponse.fromEntity(updated);
    }

    @Transactional
    public void deletePg(Long id, String currentUserEmail) {
        PgProperty pg = pgRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PG property not found with id: " + id));

        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found: " + currentUserEmail));

        // Verify Ownership: ADMIN can delete any PG; OWNER can only delete their own
        if (currentUser.getRole() != UserRole.ADMIN) {
            if (pg.getOwner() == null || !pg.getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to delete this PG property");
            }
        }

        pgRepository.delete(pg);
    }

    private String normalizeGenderType(String genderType) {
        if (genderType == null || genderType.isBlank()) {
            return "UNISEX";
        }
        String upper = genderType.trim().toUpperCase(Locale.ROOT);
        if (upper.equals("MALE") || upper.equals("FEMALE") || upper.equals("UNISEX")) {
            return upper;
        }
        throw new IllegalArgumentException("Invalid gender accommodation type: '" + genderType + "'. Allowed: MALE, FEMALE, UNISEX");
    }
}
