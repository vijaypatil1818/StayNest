package com.staynest.service;

import com.staynest.dto.RoomRequest;
import com.staynest.dto.RoomResponse;
import com.staynest.entity.PgProperty;
import com.staynest.entity.Room;
import com.staynest.entity.RoomStatus;
import com.staynest.entity.User;
import com.staynest.entity.UserRole;
import com.staynest.exception.ResourceNotFoundException;
import com.staynest.repository.PgPropertyRepository;
import com.staynest.repository.RoomRepository;
import com.staynest.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final PgPropertyRepository pgRepository;
    private final UserRepository userRepository;

    public RoomService(RoomRepository roomRepository,
                       PgPropertyRepository pgRepository,
                       UserRepository userRepository) {
        this.roomRepository = roomRepository;
        this.pgRepository = pgRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<RoomResponse> getAllRooms(Long pgId, RoomStatus status) {
        List<Room> rooms;
        if (pgId != null && status != null) {
            rooms = roomRepository.findByPgIdAndStatus(pgId, status);
        } else if (pgId != null) {
            rooms = roomRepository.findByPgId(pgId);
        } else {
            rooms = roomRepository.findAll();
        }

        return rooms.stream()
                .map(RoomResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public RoomResponse getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
        return RoomResponse.fromEntity(room);
    }

    @Transactional
    public RoomResponse createRoom(Long pgId, RoomRequest request, String currentUserEmail) {
        PgProperty pg = pgRepository.findById(pgId)
                .orElseThrow(() -> new ResourceNotFoundException("PG property not found with id: " + pgId));

        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found: " + currentUserEmail));

        // Ownership authorization check
        if (currentUser.getRole() != UserRole.ADMIN) {
            if (pg.getOwner() == null || !pg.getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to add rooms to this PG property");
            }
        }

        validateRoomPayload(pgId, request, null);

        Room room = new Room();
        room.setPg(pg);
        room.setRoomNumber(request.getRoomNumber().trim());
        room.setFloor(request.getFloor() != null ? request.getFloor() : 1);
        room.setCapacity(request.getCapacity());
        room.setOccupiedBeds(request.getOccupiedBeds() != null ? request.getOccupiedBeds() : 0);
        room.setRent(request.getRent());
        room.setStatus(resolveRoomStatus(request.getCapacity(), room.getOccupiedBeds(), request.getStatus()));
        room.setType(request.getType() != null ? request.getType() : "SINGLE");
        room.setSecurityDeposit(request.getSecurityDeposit() != null ? request.getSecurityDeposit() : BigDecimal.ZERO);
        if (request.getAmenities() != null && !request.getAmenities().isEmpty()) {
            room.setAmenities(String.join(",", request.getAmenities()));
        }
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            room.setImages(String.join(",", request.getImages()));
        }
        room.setDescription(request.getDescription());

        Room saved = roomRepository.save(room);
        return RoomResponse.fromEntity(saved);
    }

    @Transactional
    public RoomResponse updateRoom(Long id, RoomRequest request, String currentUserEmail) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));

        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found: " + currentUserEmail));

        // Ownership authorization check
        if (currentUser.getRole() != UserRole.ADMIN) {
            if (room.getPg().getOwner() == null || !room.getPg().getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to modify rooms in this PG property");
            }
        }

        validateRoomPayload(room.getPg().getId(), request, id);

        room.setRoomNumber(request.getRoomNumber().trim());
        if (request.getFloor() != null) room.setFloor(request.getFloor());
        room.setCapacity(request.getCapacity());
        room.setOccupiedBeds(request.getOccupiedBeds() != null ? request.getOccupiedBeds() : 0);
        room.setRent(request.getRent());
        room.setStatus(resolveRoomStatus(request.getCapacity(), room.getOccupiedBeds(), request.getStatus()));
        if (request.getType() != null) room.setType(request.getType());
        if (request.getSecurityDeposit() != null) room.setSecurityDeposit(request.getSecurityDeposit());
        if (request.getAmenities() != null) room.setAmenities(String.join(",", request.getAmenities()));
        if (request.getImages() != null) room.setImages(String.join(",", request.getImages()));
        if (request.getDescription() != null) room.setDescription(request.getDescription());

        Room updated = roomRepository.save(room);
        return RoomResponse.fromEntity(updated);
    }

    @Transactional
    public void deleteRoom(Long id, String currentUserEmail) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));

        User currentUser = userRepository.findByEmail(currentUserEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found: " + currentUserEmail));

        // Ownership authorization check
        if (currentUser.getRole() != UserRole.ADMIN) {
            if (room.getPg().getOwner() == null || !room.getPg().getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to delete rooms in this PG property");
            }
        }

        roomRepository.delete(room);
    }

    private void validateRoomPayload(Long pgId, RoomRequest request, Long existingRoomId) {
        if (request.getCapacity() == null || request.getCapacity() <= 0) {
            throw new IllegalArgumentException("Capacity must be greater than zero");
        }
        int occupied = request.getOccupiedBeds() != null ? request.getOccupiedBeds() : 0;
        if (occupied < 0) {
            throw new IllegalArgumentException("Occupied beds cannot be negative");
        }
        if (occupied > request.getCapacity()) {
            throw new IllegalArgumentException("Occupied beds (" + occupied + ") cannot exceed room capacity (" + request.getCapacity() + ")");
        }
        if (request.getRent() == null || request.getRent().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Monthly rent must be greater than or equal to zero");
        }

        String roomNum = request.getRoomNumber() != null ? request.getRoomNumber().trim() : "";
        if (roomNum.isBlank()) {
            throw new IllegalArgumentException("Room number is required");
        }

        boolean exists = (existingRoomId == null)
                ? roomRepository.existsByPgIdAndRoomNumber(pgId, roomNum)
                : roomRepository.existsByPgIdAndRoomNumberAndIdNot(pgId, roomNum, existingRoomId);

        if (exists) {
            throw new IllegalArgumentException("Room number '" + roomNum + "' already exists in this PG property");
        }
    }

    private RoomStatus resolveRoomStatus(int capacity, int occupiedBeds, RoomStatus requestedStatus) {
        if (requestedStatus == RoomStatus.MAINTENANCE) {
            return RoomStatus.MAINTENANCE;
        }
        if (occupiedBeds == 0) {
            return RoomStatus.AVAILABLE;
        } else if (occupiedBeds >= capacity) {
            return RoomStatus.OCCUPIED;
        } else {
            return RoomStatus.PARTIALLY_OCCUPIED;
        }
    }
}
