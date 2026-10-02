package com.staynest.controller;

import com.staynest.dto.PaymentStatusRequest;
import com.staynest.dto.RecordPaymentRequest;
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
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<RentPaymentResponse> createInvoice(
            @Valid @RequestBody RentPaymentRequest request,
            Authentication authentication
    ) {
        RentPaymentResponse response = rentPaymentService.createInvoice(request, authentication.getName());
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<RentPaymentResponse>> getAllInvoices(
            @RequestParam(required = false) Long pgId,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) PaymentStatus status,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) String month,
            Authentication authentication
    ) {
        List<RentPaymentResponse> invoices = rentPaymentService.getAllInvoices(
                pgId, roomId, tenantId, status, year, month, authentication.getName()
        );
        return ResponseEntity.ok(invoices);
    }

    @GetMapping("/overdue")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<RentPaymentResponse>> getOverdueInvoices(
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate dueDate,
            Authentication authentication
    ) {
        List<RentPaymentResponse> overdue = rentPaymentService.getOverdueInvoices(dueDate, authentication.getName());
        return ResponseEntity.ok(overdue);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<RentPaymentResponse> getInvoiceById(
            @PathVariable Long id,
            Authentication authentication
    ) {
        RentPaymentResponse invoice = rentPaymentService.getInvoiceById(id, authentication.getName());
        return ResponseEntity.ok(invoice);
    }

    @PostMapping("/{id}/pay")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<RentPaymentResponse> recordPayment(
            @PathVariable Long id,
            @Valid @RequestBody RecordPaymentRequest request,
            Authentication authentication
    ) {
        RentPaymentResponse response = rentPaymentService.recordPayment(id, request, authentication.getName());
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<RentPaymentResponse> updatePaymentStatus(
            @PathVariable Long id,
            @RequestBody PaymentStatusRequest request,
            Authentication authentication
    ) {
        RentPaymentResponse response = rentPaymentService.updatePaymentStatus(id, request, authentication.getName());
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<Void> deleteInvoice(
            @PathVariable Long id,
            Authentication authentication
    ) {
        rentPaymentService.deleteInvoice(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
