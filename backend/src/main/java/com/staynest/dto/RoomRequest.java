package com.staynest.dto;

import com.staynest.entity.RoomStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class RoomRequest {

    @NotBlank(message = "Room number is required")
    @Size(max = 30, message = "Room number cannot exceed 30 characters")
    private String roomNumber;

    @NotNull(message = "Floor is required")
    private Integer floor = 1;

    @NotNull(message = "Capacity is required")
    @Min(value = 1, message = "Capacity must be greater than zero")
    private Integer capacity = 1;

    @NotNull(message = "Occupied beds count is required")
    @Min(value = 0, message = "Occupied beds cannot be negative")
    private Integer occupiedBeds = 0;

    @NotNull(message = "Monthly rent is required")
    @DecimalMin(value = "0.00", message = "Rent must be greater than or equal to zero")
    private BigDecimal rent;

    private RoomStatus status;
    private String type = "SINGLE";
    private BigDecimal securityDeposit = BigDecimal.ZERO;
    private List<String> amenities = new ArrayList<>();
    private List<String> images = new ArrayList<>();
    private String description;

    public RoomRequest() {
    }

    public RoomRequest(String roomNumber, Integer floor, Integer capacity, Integer occupiedBeds, BigDecimal rent) {
        this.roomNumber = roomNumber;
        this.floor = floor;
        this.capacity = capacity;
        this.occupiedBeds = occupiedBeds;
        this.rent = rent;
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
}
