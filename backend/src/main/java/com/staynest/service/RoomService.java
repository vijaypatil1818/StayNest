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
import java.util.stream.Collectors;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final PgPropertyRepository pgRepository;
    private final UserRepository userRepository;

    public RoomService(RoomRepository roomRepository, PgPropertyRepository pgRepository, UserRepository userRepository) {
        this.roomRepository = roomRepository;
        this.pgRepository = pgRepository;
        this.userRepository = userRepository;
    }

    public List<RoomResponse> getAllRooms(Long pgId, RoomStatus status) {
        List<Room> list;
        if (pgId != null && status != null) {
            list = roomRepository.findByPgIdAndStatus(pgId, status);
        } else if (pgId != null) {
            list = roomRepository.findByPgId(pgId);
        } else if (status != null) {
            list = roomRepository.findByStatus(status);
        } else {
            list = roomRepository.findAll();
        }

        return list.stream().map(RoomResponse::fromEntity).collect(Collectors.toList());
    }

    public RoomResponse getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
        return RoomResponse.fromEntity(room);
    }

    @Transactional
    public RoomResponse createRoom(Long pgId, RoomRequest request, String userEmail) {
        PgProperty pg = pgRepository.findById(pgId)
                .orElseThrow(() -> new ResourceNotFoundException("PG not found with id: " + pgId));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        if (user.getRole() != UserRole.ADMIN && !pg.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not allowed to add rooms to this PG");
        }

        Room room = new Room();
        room.setPg(pg);
        room.setRoomNumber(request.getRoomNumber().trim());
        room.setFloor(request.getFloor());
        room.setCapacity(request.getCapacity());
        room.setOccupiedBeds(request.getOccupiedBeds() != null ? request.getOccupiedBeds() : 0);
        room.setRent(request.getRent());
        room.setStatus(request.getStatus() != null ? request.getStatus() : RoomStatus.AVAILABLE);
        room.setType(request.getType() != null ? request.getType().toLowerCase() : "double");
        room.setSecurityDeposit(request.getSecurityDeposit() != null ? request.getSecurityDeposit() : BigDecimal.ZERO);
        room.setDescription(request.getDescription());

        if (request.getAmenities() != null) {
            room.setAmenities(String.join(",", request.getAmenities()));
        }
        if (request.getImages() != null) {
            room.setImages(String.join(",", request.getImages()));
        }

        Room saved = roomRepository.save(room);
        return RoomResponse.fromEntity(saved);
    }

    @Transactional
    public RoomResponse updateRoom(Long id, RoomRequest request, String userEmail) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        if (user.getRole() != UserRole.ADMIN && !room.getPg().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not allowed to update this room");
        }

        if (request.getRoomNumber() != null) room.setRoomNumber(request.getRoomNumber().trim());
        if (request.getFloor() != null) room.setFloor(request.getFloor());
        if (request.getCapacity() != null) room.setCapacity(request.getCapacity());
        if (request.getOccupiedBeds() != null) room.setOccupiedBeds(request.getOccupiedBeds());
        if (request.getRent() != null) room.setRent(request.getRent());
        if (request.getStatus() != null) room.setStatus(request.getStatus());
        if (request.getType() != null) room.setType(request.getType().toLowerCase());
        if (request.getSecurityDeposit() != null) room.setSecurityDeposit(request.getSecurityDeposit());
        if (request.getDescription() != null) room.setDescription(request.getDescription());

        if (request.getAmenities() != null) {
            room.setAmenities(String.join(",", request.getAmenities()));
        }
        if (request.getImages() != null) {
            room.setImages(String.join(",", request.getImages()));
        }

        Room updated = roomRepository.save(room);
        return RoomResponse.fromEntity(updated);
    }

    @Transactional
    public void deleteRoom(Long id, String userEmail) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        if (user.getRole() != UserRole.ADMIN && !room.getPg().getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not allowed to delete this room");
        }

        roomRepository.delete(room);
    }
}
