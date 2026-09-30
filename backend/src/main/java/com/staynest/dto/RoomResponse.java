package com.staynest.dto;

import com.staynest.entity.Room;
import com.staynest.entity.RoomStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public class RoomResponse {
    private Long id;
    private Long pgId;
    private String pgName;
    private String roomNumber;
    private int floor;
    private int capacity;
    private int occupiedBeds;
    private BigDecimal rent;
    private RoomStatus status;
    private String type;
    private BigDecimal securityDeposit;
    private List<String> amenities;
    private List<String> images;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public RoomResponse() {
    }

    public static RoomResponse fromEntity(Room room) {
        if (room == null) return null;
        RoomResponse res = new RoomResponse();
        res.setId(room.getId());
        if (room.getPg() != null) {
            res.setPgId(room.getPg().getId());
            res.setPgName(room.getPg().getName());
        }
        res.setRoomNumber(room.getRoomNumber());
        res.setFloor(room.getFloor());
        res.setCapacity(room.getCapacity());
        res.setOccupiedBeds(room.getOccupiedBeds());
        res.setRent(room.getRent());
        res.setStatus(room.getStatus());
        res.setType(room.getType());
        res.setSecurityDeposit(room.getSecurityDeposit());
        res.setDescription(room.getDescription());
        res.setCreatedAt(room.getCreatedAt());
        res.setUpdatedAt(room.getUpdatedAt());

        if (room.getAmenities() != null && !room.getAmenities().trim().isEmpty()) {
            res.setAmenities(Arrays.asList(room.getAmenities().split(",")));
        } else {
            res.setAmenities(Collections.emptyList());
        }

        if (room.getImages() != null && !room.getImages().trim().isEmpty()) {
            res.setImages(Arrays.asList(room.getImages().split(",")));
        } else {
            res.setImages(Collections.emptyList());
        }

        return res;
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

    public int getFloor() {
        return floor;
    }

    public void setFloor(int floor) {
        this.floor = floor;
    }

    public int getCapacity() {
        return capacity;
    }

    public void setCapacity(int capacity) {
        this.capacity = capacity;
    }

    public int getOccupiedBeds() {
        return occupiedBeds;
    }

    public void setOccupiedBeds(int occupiedBeds) {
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
