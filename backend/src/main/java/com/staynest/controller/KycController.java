package com.staynest.controller;

import com.staynest.service.KycService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/kyc/aadhaar")
public class KycController {

    public record ReviewRequest(String status, String reason) {}

    private final KycService kycService;

    public KycController(KycService kycService) {
        this.kycService = kycService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<KycService.AadhaarStatus> upload(@RequestParam("aadhaarNumber") String aadhaarNumber,
                                                           @RequestParam("file") MultipartFile file,
                                                           Authentication auth) {
        return ResponseEntity.ok(kycService.upload(auth.getName(), aadhaarNumber, file));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<KycService.AadhaarStatus> mine(Authentication auth) {
        return ResponseEntity.ok(kycService.mine(auth.getName()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<List<KycService.AadhaarStatus>> list(Authentication auth) {
        return ResponseEntity.ok(kycService.list(auth.getName()));
    }

    @GetMapping("/{id}/file")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<byte[]> file(@PathVariable Long id, Authentication auth) {
        KycService.AadhaarFile f = kycService.file(id, auth.getName());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.inline().filename(f.fileName()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(f.data());
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<KycService.AadhaarStatus> review(@PathVariable Long id, @RequestBody ReviewRequest body,
                                                           Authentication auth) {
        return ResponseEntity.ok(kycService.review(id, auth.getName(), body.status(), body.reason()));
    }
}
