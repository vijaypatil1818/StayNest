package com.staynest.dto;

import com.staynest.entity.Room;
import com.staynest.entity.RoomStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class RoomResponse {

    private Long id;
    private Long pgId;
    private String pgName;
    private String roomNumber;
    private Integer floor;
    private Integer capacity;
    private Integer occupiedBeds;
    private BigDecimal rent;
    private RoomStatus status;
    private String type;
    private BigDecimal securityDeposit;
    private List<String> amenities = new ArrayList<>();
    private List<String> images = new ArrayList<>();
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public RoomResponse() {
    }

    public static RoomResponse fromEntity(Room room) {
        if (room == null) return null;

        RoomResponse response = new RoomResponse();
        response.setId(room.getId());
        if (room.getPg() != null) {
            response.setPgId(room.getPg().getId());
            response.setPgName(room.getPg().getName());
        }
        response.setRoomNumber(room.getRoomNumber());
        response.setFloor(room.getFloor());
        response.setCapacity(room.getCapacity());
        response.setOccupiedBeds(room.getOccupiedBeds());
        response.setRent(room.getRent());
        response.setStatus(room.getStatus());
        response.setType(room.getType() != null ? room.getType() : "SINGLE");
        response.setSecurityDeposit(room.getSecurityDeposit() != null ? room.getSecurityDeposit() : BigDecimal.ZERO);
        response.setDescription(room.getDescription());
        response.setCreatedAt(room.getCreatedAt());
        response.setUpdatedAt(room.getUpdatedAt());

        // Parse amenities
        if (room.getAmenities() != null && !room.getAmenities().isBlank()) {
            response.setAmenities(Arrays.stream(room.getAmenities().split("[,;]"))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList());
        }

        // Parse images
        if (room.getImages() != null && !room.getImages().isBlank()) {
            response.setImages(Arrays.stream(room.getImages().split("[,\n]"))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList());
        }

        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getPgId() {
        return pgId;
    }

    public void setPgId(Long pgId) {
        this.pgId = pgId;
    }

    public String getPgName() {
        return pgName;
    }

    public void setPgName(String pgName) {
        this.pgName = pgName;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public Integer getFloor() {
        return floor;
    }

    public void setFloor(Integer floor) {
        this.floor = floor;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public Integer getOccupiedBeds() {
        return occupiedBeds;
    }

    public void setOccupiedBeds(Integer occupiedBeds) {
        this.occupiedBeds = occupiedBeds;
    }

    public BigDecimal getRent() {
        return rent;
    }

    public void setRent(BigDecimal rent) {
        this.rent = rent;
    }

    public RoomStatus getStatus() {
        return status;
    }

    public void setStatus(RoomStatus status) {
        this.status = status;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public BigDecimal getSecurityDeposit() {
        return securityDeposit;
    }

    public void setSecurityDeposit(BigDecimal securityDeposit) {
        this.securityDeposit = securityDeposit;
    }

    public List<String> getAmenities() {
        return amenities;
    }

    public void setAmenities(List<String> amenities) {
        this.amenities = amenities;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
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
