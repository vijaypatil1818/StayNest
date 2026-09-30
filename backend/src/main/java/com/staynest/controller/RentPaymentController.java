package com.staynest.controller;

import com.staynest.dto.RentPaymentRequest;
import com.staynest.dto.RentPaymentResponse;
import com.staynest.entity.PaymentStatus;
import com.staynest.service.RentPaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/rent-payments")
public class RentPaymentController {

    private final RentPaymentService rentPaymentService;

    public RentPaymentController(RentPaymentService rentPaymentService) {
        this.rentPaymentService = rentPaymentService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<RentPaymentResponse> createRentPayment(
            @Valid @RequestBody RentPaymentRequest request,
            Authentication authentication
    ) {
        RentPaymentResponse created = rentPaymentService.createRentPayment(request, authentication.getName());
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<RentPaymentResponse>> getAllPayments(
            @RequestParam(required = false) Long pgId,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) PaymentStatus status,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            Authentication authentication
    ) {
        List<RentPaymentResponse> list = rentPaymentService.getAllPayments(
                pgId, roomId, tenantId, status, month, year, authentication.getName()
        );
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<RentPaymentResponse> getPaymentById(
            @PathVariable Long id,
            Authentication authentication
    ) {
        RentPaymentResponse payment = rentPaymentService.getPaymentById(id, authentication.getName());
        return ResponseEntity.ok(payment);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<RentPaymentResponse> updatePayment(
            @PathVariable Long id,
            @RequestBody RentPaymentRequest request,
            Authentication authentication
    ) {
        RentPaymentResponse updated = rentPaymentService.updatePayment(id, request, authentication.getName());
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<Void> deletePayment(
            @PathVariable Long id,
            Authentication authentication
    ) {
        rentPaymentService.deletePayment(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
