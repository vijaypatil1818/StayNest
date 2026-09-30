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
import java.util.stream.Collectors;

@Service
public class PgService {

    private final PgPropertyRepository pgRepository;
    private final UserRepository userRepository;

    public PgService(PgPropertyRepository pgRepository, UserRepository userRepository) {
        this.pgRepository = pgRepository;
        this.userRepository = userRepository;
    }

    public List<PgResponse> getAllPgs(String city, String genderType, String search, Long ownerId) {
        List<PgProperty> list;
        if (city != null && !city.trim().isEmpty()) {
            list = pgRepository.findByCityIgnoreCase(city.trim());
        } else if (ownerId != null) {
            list = pgRepository.findByOwnerId(ownerId);
        } else {
            list = pgRepository.findAll();
        }

        if (genderType != null && !genderType.trim().isEmpty()) {
            String gt = genderType.trim().toLowerCase();
            list = list.stream()
                    .filter(p -> p.getGenderType().toLowerCase().equals(gt))
                    .collect(Collectors.toList());
        }

        if (search != null && !search.trim().isEmpty()) {
            String q = search.trim().toLowerCase();
            list = list.stream()
                    .filter(p -> p.getName().toLowerCase().contains(q) ||
                            p.getCity().toLowerCase().contains(q) ||
                            p.getAddress().toLowerCase().contains(q))
                    .collect(Collectors.toList());
        }

        return list.stream().map(PgResponse::fromEntity).collect(Collectors.toList());
    }

    public PgResponse getPgById(Long id) {
        PgProperty pg = pgRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PG not found with id: " + id));
        return PgResponse.fromEntity(pg);
    }

    @Transactional
    public PgResponse createPg(PgRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        User owner = user;
        if (user.getRole() == UserRole.ADMIN && request.getOwnerId() != null) {
            owner = userRepository.findById(request.getOwnerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Owner not found with id: " + request.getOwnerId()));
        }

        PgProperty pg = new PgProperty();
        pg.setOwner(owner);
        pg.setName(request.getName().trim());
        pg.setDescription(request.getDescription());
        pg.setAddress(request.getAddress().trim());
        pg.setCity(request.getCity().trim());
        pg.setState(request.getState().trim());
        pg.setPincode(request.getPincode().trim());
        pg.setGenderType(request.getGenderType().trim().toUpperCase());
        pg.setTagline(request.getTagline());
        pg.setContactNumber(request.getContactNumber());
        pg.setCheckInTime(request.getCheckInTime());
        pg.setCheckOutTime(request.getCheckOutTime());
        pg.setStatus(request.getStatus() != null ? request.getStatus().toUpperCase() : "ACTIVE");

        if (request.getAmenities() != null) {
            pg.setAmenities(String.join(",", request.getAmenities()));
        }
        if (request.getRules() != null) {
            pg.setRules(String.join("\n", request.getRules()));
        }
        if (request.getImages() != null) {
            pg.setImages(String.join(",", request.getImages()));
        }

        PgProperty saved = pgRepository.save(pg);
        return PgResponse.fromEntity(saved);
    }

    @Transactional
    public PgResponse updatePg(Long id, PgRequest request, String userEmail) {
        PgProperty pg = pgRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PG not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        if (user.getRole() != UserRole.ADMIN && !pg.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not allowed to update this PG property");
        }

        if (request.getName() != null) pg.setName(request.getName().trim());
        if (request.getDescription() != null) pg.setDescription(request.getDescription());
        if (request.getAddress() != null) pg.setAddress(request.getAddress().trim());
        if (request.getCity() != null) pg.setCity(request.getCity().trim());
        if (request.getState() != null) pg.setState(request.getState().trim());
        if (request.getPincode() != null) pg.setPincode(request.getPincode().trim());
        if (request.getGenderType() != null) pg.setGenderType(request.getGenderType().trim().toUpperCase());
        if (request.getTagline() != null) pg.setTagline(request.getTagline());
        if (request.getContactNumber() != null) pg.setContactNumber(request.getContactNumber());
        if (request.getCheckInTime() != null) pg.setCheckInTime(request.getCheckInTime());
        if (request.getCheckOutTime() != null) pg.setCheckOutTime(request.getCheckOutTime());
        if (request.getStatus() != null) pg.setStatus(request.getStatus().toUpperCase());

        if (request.getAmenities() != null) {
            pg.setAmenities(String.join(",", request.getAmenities()));
        }
        if (request.getRules() != null) {
            pg.setRules(String.join("\n", request.getRules()));
        }
        if (request.getImages() != null) {
            pg.setImages(String.join(",", request.getImages()));
        }

        PgProperty updated = pgRepository.save(pg);
        return PgResponse.fromEntity(updated);
    }

    @Transactional
    public void deletePg(Long id, String userEmail) {
        PgProperty pg = pgRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PG not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        if (user.getRole() != UserRole.ADMIN && !pg.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not allowed to delete this PG property");
        }

        pgRepository.delete(pg);
    }
}
