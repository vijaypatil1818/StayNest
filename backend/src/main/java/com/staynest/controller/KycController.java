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

/** {type} is aadhaar, pan or police. */
@RestController
@RequestMapping("/api/v1/kyc")
public class KycController {

    public record ReviewRequest(String status, String reason) {}

    private final KycService kycService;

    public KycController(KycService kycService) {
        this.kycService = kycService;
    }

    /** Tenants upload aadhaar/pan for themselves; owners/admins upload police for a tenantId. */
    @PostMapping(value = "/{type}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<KycService.KycDoc> upload(@PathVariable String type,
                                                    @RequestParam("number") String number,
                                                    @RequestParam("file") MultipartFile file,
                                                    @RequestParam(value = "tenantId", required = false) Long tenantId,
                                                    Authentication auth) {
        return ResponseEntity.ok(kycService.upload(auth.getName(), type, number, file, tenantId));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<KycService.KycDoc>> mineAll(Authentication auth) {
        return ResponseEntity.ok(kycService.mineAll(auth.getName()));
    }

    @GetMapping("/tenants")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<List<KycService.TenantKyc>> registry(Authentication auth) {
        return ResponseEntity.ok(kycService.registry(auth.getName()));
    }

    @GetMapping("/{type}/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<KycService.KycDoc> mine(@PathVariable String type, Authentication auth) {
        return ResponseEntity.ok(kycService.mine(auth.getName(), type));
    }

    @GetMapping("/{type}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<List<KycService.KycDoc>> list(@PathVariable String type, Authentication auth) {
        return ResponseEntity.ok(kycService.list(auth.getName(), type));
    }

    @GetMapping("/{type}/{id}/file")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<byte[]> file(@PathVariable String type, @PathVariable Long id, Authentication auth) {
        KycService.KycFile f = kycService.file(id, type, auth.getName());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.inline().filename(f.fileName()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(f.data());
    }

    @PatchMapping("/{type}/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public ResponseEntity<KycService.KycDoc> review(@PathVariable String type, @PathVariable Long id,
                                                    @RequestBody ReviewRequest body, Authentication auth) {
        return ResponseEntity.ok(kycService.review(id, type, auth.getName(), body.status(), body.reason()));
    }
}
