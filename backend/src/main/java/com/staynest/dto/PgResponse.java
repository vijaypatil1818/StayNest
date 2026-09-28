package com.staynest.dto;

import com.staynest.entity.PgProperty;
import com.staynest.entity.Room;
import com.staynest.entity.RoomStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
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
    private List<String> amenities = new ArrayList<>();
    private String tagline;
    private String contactNumber;
    private List<String> rules = new ArrayList<>();
    private List<String> images = new ArrayList<>();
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

        PgResponse response = new PgResponse();
        response.setId(pg.getId());
        response.setName(pg.getName());
        response.setDescription(pg.getDescription());
        response.setAddress(pg.getAddress());
        response.setCity(pg.getCity());
        response.setState(pg.getState());
        response.setPincode(pg.getPincode());
        response.setGenderType(pg.getGenderType());
        response.setTagline(pg.getTagline());
        response.setContactNumber(pg.getContactNumber());
        response.setCheckInTime(pg.getCheckInTime());
        response.setCheckOutTime(pg.getCheckOutTime());
        response.setStatus(pg.getStatus());
        response.setCreatedAt(pg.getCreatedAt());
        response.setUpdatedAt(pg.getUpdatedAt());

        if (pg.getOwner() != null) {
            response.setOwner(UserSummaryResponse.fromEntity(pg.getOwner()));
        }

        // Amenities parsing (stored as comma-delimited or json)
        if (pg.getAmenities() != null && !pg.getAmenities().isBlank()) {
            response.setAmenities(Arrays.stream(pg.getAmenities().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList());
        }

        // Rules parsing (separated by newline or delimiter)
        if (pg.getRules() != null && !pg.getRules().isBlank()) {
            response.setRules(Arrays.stream(pg.getRules().split("[\n;]"))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList());
        }

        // Images parsing (separated by comma or newline)
        if (pg.getImages() != null && !pg.getImages().isBlank()) {
            response.setImages(Arrays.stream(pg.getImages().split("[,\n]"))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList());
        }

        // Room summary calculations
        if (pg.getRooms() != null && !pg.getRooms().isEmpty()) {
            response.setTotalRooms(pg.getRooms().size());
            int occupied = 0;
            BigDecimal minRent = null;

            for (Room room : pg.getRooms()) {
                if (room.getStatus() == RoomStatus.OCCUPIED) {
                    occupied++;
                }
                if (room.getRent() != null) {
                    if (minRent == null || room.getRent().compareTo(minRent) < 0) {
                        minRent = room.getRent();
                    }
                }
            }

            response.setOccupiedRooms(occupied);
            response.setAvailableRooms(Math.max(0, pg.getRooms().size() - occupied));
            response.setStartingPrice(minRent != null ? minRent : BigDecimal.valueOf(6000));
        } else {
            response.setTotalRooms(0);
            response.setOccupiedRooms(0);
            response.setAvailableRooms(0);
            response.setStartingPrice(BigDecimal.valueOf(6000));
        }

        return response;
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
