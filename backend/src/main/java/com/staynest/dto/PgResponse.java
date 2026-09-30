package com.staynest.dto;

import com.staynest.entity.PgProperty;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public class PgResponse {
    private Long id;
    private String name;
    private String description;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String genderType;
    private List<String> amenities;
    private String tagline;
    private String contactNumber;
    private List<String> rules;
    private List<String> images;
    private String checkInTime;
    private String checkOutTime;
    private String status;
    private UserSummaryResponse owner;
    private int totalRooms;
    private int occupiedRooms;
    private int availableRooms;
    private BigDecimal startingPrice;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public PgResponse() {
    }

    public static PgResponse fromEntity(PgProperty pg) {
        if (pg == null) return null;
        PgResponse res = new PgResponse();
        res.setId(pg.getId());
        res.setName(pg.getName());
        res.setDescription(pg.getDescription());
        res.setAddress(pg.getAddress());
        res.setCity(pg.getCity());
        res.setState(pg.getState());
        res.setPincode(pg.getPincode());
        res.setGenderType(pg.getGenderType());
        res.setTagline(pg.getTagline());
        res.setContactNumber(pg.getContactNumber());
        res.setCheckInTime(pg.getCheckInTime());
        res.setCheckOutTime(pg.getCheckOutTime());
        res.setStatus(pg.getStatus());
        res.setCreatedAt(pg.getCreatedAt());
        res.setUpdatedAt(pg.getUpdatedAt());

        if (pg.getOwner() != null) {
            res.setOwner(UserSummaryResponse.fromEntity(pg.getOwner()));
        }

        if (pg.getAmenities() != null && !pg.getAmenities().trim().isEmpty()) {
            res.setAmenities(Arrays.asList(pg.getAmenities().split(",")));
        } else {
            res.setAmenities(Collections.emptyList());
        }

        if (pg.getRules() != null && !pg.getRules().trim().isEmpty()) {
            res.setRules(Arrays.asList(pg.getRules().split("\n")));
        } else {
            res.setRules(Collections.emptyList());
        }

        if (pg.getImages() != null && !pg.getImages().trim().isEmpty()) {
            res.setImages(Arrays.asList(pg.getImages().split(",")));
        } else {
            res.setImages(Collections.emptyList());
        }

        res.setStartingPrice(BigDecimal.valueOf(7500));
        return res;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }

    public String getGenderType() {
        return genderType;
    }

    public void setGenderType(String genderType) {
        this.genderType = genderType;
    }

    public List<String> getAmenities() {
        return amenities;
    }

    public void setAmenities(List<String> amenities) {
        this.amenities = amenities;
    }

    public String getTagline() {
        return tagline;
    }

    public void setTagline(String tagline) {
        this.tagline = tagline;
    }

    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }

    public List<String> getRules() {
        return rules;
    }

    public void setRules(List<String> rules) {
        this.rules = rules;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images;
    }

    public String getCheckInTime() {
        return checkInTime;
    }

    public void setCheckInTime(String checkInTime) {
        this.checkInTime = checkInTime;
    }

    public String getCheckOutTime() {
        return checkOutTime;
    }

    public void setCheckOutTime(String checkOutTime) {
        this.checkOutTime = checkOutTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public UserSummaryResponse getOwner() {
        return owner;
    }

    public void setOwner(UserSummaryResponse owner) {
        this.owner = owner;
    }

    public int getTotalRooms() {
        return totalRooms;
    }

    public void setTotalRooms(int totalRooms) {
        this.totalRooms = totalRooms;
    }

    public int getOccupiedRooms() {
        return occupiedRooms;
    }

    public void setOccupiedRooms(int occupiedRooms) {
        this.occupiedRooms = occupiedRooms;
    }

    public int getAvailableRooms() {
        return availableRooms;
    }

    public void setAvailableRooms(int availableRooms) {
        this.availableRooms = availableRooms;
    }

    public BigDecimal getStartingPrice() {
        return startingPrice;
    }

    public void setStartingPrice(BigDecimal startingPrice) {
        this.startingPrice = startingPrice;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
