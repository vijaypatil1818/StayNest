package com.staynest.controller;

import com.staynest.dto.BookingRequest;
import com.staynest.dto.BookingResponse;
import com.staynest.dto.BookingStatusRequest;
import com.staynest.entity.BookingStatus;
import com.staynest.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody BookingRequest request,
            Authentication authentication
    ) {
        BookingResponse created = bookingService.createBooking(request, authentication.getName());
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<BookingResponse>> getAllBookings(
            @RequestParam(required = false) Long pgId,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) BookingStatus status,
            Authentication authentication
    ) {
        List<BookingResponse> bookings = bookingService.getAllBookings(pgId, roomId, tenantId, status, authentication.getName());
        return ResponseEntity.ok(bookings);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<BookingResponse> getBookingById(
            @PathVariable Long id,
            Authentication authentication
    ) {
        BookingResponse booking = bookingService.getBookingById(id, authentication.getName());
        return ResponseEntity.ok(booking);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<BookingResponse> updateBookingStatus(
            @PathVariable Long id,
            @Valid @RequestBody BookingStatusRequest statusRequest,
            Authentication authentication
    ) {
        BookingResponse updated = bookingService.updateBookingStatus(
                id,
                statusRequest.getStatus(),
                statusRequest.getReason(),
                authentication.getName()
        );
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> deleteBooking(
            @PathVariable Long id,
            Authentication authentication
    ) {
        bookingService.deleteBooking(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
