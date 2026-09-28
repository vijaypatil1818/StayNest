package com.staynest.controller;

import com.staynest.dto.PgRequest;
import com.staynest.dto.PgResponse;
import com.staynest.dto.RoomRequest;
import com.staynest.dto.RoomResponse;
import com.staynest.entity.RoomStatus;
import com.staynest.service.PgService;
import com.staynest.service.RoomService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pgs")
public class PgController {

    private final PgService pgService;
    private final RoomService roomService;

    public PgController(PgService pgService, RoomService roomService) {
        this.pgService = pgService;
        this.roomService = roomService;
    }

    @GetMapping
    public ResponseEntity<List<PgResponse>> getAllPgs(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String genderType,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long ownerId
    ) {
        List<PgResponse> pgs = pgService.getAllPgs(city, genderType, search, ownerId);
        return ResponseEntity.ok(pgs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PgResponse> getPgById(@PathVariable Long id) {
        PgResponse pg = pgService.getPgById(id);
        return ResponseEntity.ok(pg);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<PgResponse> createPg(@Valid @RequestBody PgRequest request, Authentication authentication) {
        PgResponse created = pgService.createPg(request, authentication.getName());
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<PgResponse> updatePg(
            @PathVariable Long id,
            @Valid @RequestBody PgRequest request,
            Authentication authentication
    ) {
        PgResponse updated = pgService.updatePg(id, request, authentication.getName());
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<Void> deletePg(@PathVariable Long id, Authentication authentication) {
        pgService.deletePg(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    // Nested PG Rooms Endpoints
    @GetMapping("/{pgId}/rooms")
    public ResponseEntity<List<RoomResponse>> getRoomsForPg(
            @PathVariable Long pgId,
            @RequestParam(required = false) RoomStatus status
    ) {
        List<RoomResponse> rooms = roomService.getAllRooms(pgId, status);
        return ResponseEntity.ok(rooms);
    }

    @PostMapping("/{pgId}/rooms")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<RoomResponse> createRoomForPg(
            @PathVariable Long pgId,
            @Valid @RequestBody RoomRequest request,
            Authentication authentication
    ) {
        RoomResponse created = roomService.createRoom(pgId, request, authentication.getName());
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }
}
