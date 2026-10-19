package com.staynest.service;

import com.staynest.entity.User;
import com.staynest.entity.UserRole;
import com.staynest.exception.ResourceNotFoundException;
import com.staynest.repository.UserRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Aadhaar KYC: a tenant uploads their Aadhaar PDF, the server validates it automatically
 * (UIDAI number format + Verhoeff checksum, real PDF, size limit), and an owner/admin
 * then reviews the document and marks it VERIFIED or REJECTED.
 *
 * Plain JDBC rather than a JPA entity: the PDF is a BLOB, and keeping it out of the
 * entity model keeps it out of Hibernate's schema validation and out of every user load.
 * ponytail: PDF stored in MySQL, move to object storage if documents grow past a few thousand.
 */
@Service
public class KycService {

    static final long MAX_BYTES = 2L * 1024 * 1024;

    public record AadhaarStatus(Long id, Long userId, String tenantName, String tenantEmail,
                                String aadhaarMasked, String fileName, String status,
                                String rejectReason, LocalDateTime uploadedAt, LocalDateTime reviewedAt) {}

    public record AadhaarFile(String fileName, byte[] data) {}

    private static final String SELECT =
            "SELECT a.id, a.user_id, u.name, u.email, a.aadhaar_last4, a.file_name, a.status, a.reject_reason, " +
            "a.uploaded_at, a.reviewed_at FROM aadhaar_documents a JOIN users u ON u.id = a.user_id ";

    // An owner may only see documents of tenants who have booked one of the owner's PGs.
    private static final String OWNER_SCOPE =
            "EXISTS (SELECT 1 FROM bookings b JOIN pgs p ON p.id = b.pg_id WHERE b.tenant_id = a.user_id AND p.owner_id = ?)";

    private static final RowMapper<AadhaarStatus> ROW = (rs, n) -> new AadhaarStatus(
            rs.getLong("id"), rs.getLong("user_id"), rs.getString("name"), rs.getString("email"),
            "XXXX-XXXX-" + rs.getString("aadhaar_last4"), rs.getString("file_name"), rs.getString("status"),
            rs.getString("reject_reason"),
            rs.getTimestamp("uploaded_at") == null ? null : rs.getTimestamp("uploaded_at").toLocalDateTime(),
            rs.getTimestamp("reviewed_at") == null ? null : rs.getTimestamp("reviewed_at").toLocalDateTime());

    private final JdbcTemplate jdbc;
    private final UserRepository userRepository;

    public KycService(JdbcTemplate jdbc, UserRepository userRepository) {
        this.jdbc = jdbc;
        this.userRepository = userRepository;
    }

    @Transactional
    public AadhaarStatus upload(String email, String aadhaarNumber, MultipartFile file) {
        User user = user(email);
        if (user.getRole() != UserRole.TENANT) {
            throw new AccessDeniedException("Only tenants submit Aadhaar for KYC");
        }

        String digits = aadhaarNumber == null ? "" : aadhaarNumber.replaceAll("[\\s-]", "");
        if (!isValidAadhaar(digits)) {
            throw new IllegalArgumentException(
                    "Invalid Aadhaar number. It must be 12 digits, cannot start with 0 or 1, and must pass the UIDAI checksum.");
        }

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please attach your Aadhaar card as a PDF");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("Aadhaar PDF must be 2 MB or smaller");
        }
        byte[] data;
        try {
            data = file.getBytes();
        } catch (IOException e) {
            throw new IllegalArgumentException("Could not read the uploaded file");
        }
        // Check the bytes, not the browser-supplied content type or file extension.
        if (!isPdf(data)) {
            throw new IllegalArgumentException("The uploaded file is not a PDF");
        }

        // Re-uploading replaces the previous document and sends it back for review.
        jdbc.update("DELETE FROM aadhaar_documents WHERE user_id = ?", user.getId());
        jdbc.update("INSERT INTO aadhaar_documents (user_id, aadhaar_last4, file_name, file_data, status) VALUES (?, ?, ?, ?, 'PENDING')",
                user.getId(), digits.substring(8), safeFileName(file.getOriginalFilename()), data);
        return mine(email);
    }

    @Transactional(readOnly = true)
    public AadhaarStatus mine(String email) {
        User user = user(email);
        List<AadhaarStatus> rows = jdbc.query(SELECT + "WHERE a.user_id = ?", ROW, user.getId());
        return rows.isEmpty()
                ? new AadhaarStatus(null, user.getId(), user.getName(), user.getEmail(), null, null, "NOT_SUBMITTED", null, null, null)
                : rows.get(0);
    }

    @Transactional(readOnly = true)
    public List<AadhaarStatus> list(String email) {
        User user = user(email);
        String order = "ORDER BY CASE a.status WHEN 'PENDING' THEN 0 ELSE 1 END, a.uploaded_at DESC";
        return switch (user.getRole()) {
            case ADMIN -> jdbc.query(SELECT + order, ROW);
            case OWNER -> jdbc.query(SELECT + "WHERE " + OWNER_SCOPE + " " + order, ROW, user.getId());
            default -> throw new AccessDeniedException("Only owners and admins review KYC documents");
        };
    }

    @Transactional(readOnly = true)
    public AadhaarFile file(Long id, String email) {
        User user = user(email);
        checkAccess(id, user);
        return jdbc.queryForObject("SELECT file_name, file_data FROM aadhaar_documents WHERE id = ?",
                (rs, n) -> new AadhaarFile(rs.getString("file_name"), rs.getBytes("file_data")), id);
    }

    @Transactional
    public AadhaarStatus review(Long id, String email, String status, String reason) {
        User user = user(email);
        if (user.getRole() != UserRole.ADMIN && user.getRole() != UserRole.OWNER) {
            throw new AccessDeniedException("Only owners and admins review KYC documents");
        }
        checkAccess(id, user);

        String decision = status == null ? "" : status.trim().toUpperCase();
        if (!decision.equals("VERIFIED") && !decision.equals("REJECTED")) {
            throw new IllegalArgumentException("Status must be VERIFIED or REJECTED");
        }
        String why = reason == null ? null : reason.trim();
        if (decision.equals("REJECTED") && (why == null || why.isEmpty())) {
            throw new IllegalArgumentException("Give the tenant a reason when rejecting their Aadhaar");
        }

        jdbc.update("UPDATE aadhaar_documents SET status = ?, reject_reason = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?",
                decision, decision.equals("REJECTED") ? why : null, user.getId(), id);
        return jdbc.query(SELECT + "WHERE a.id = ?", ROW, id).get(0);
    }

    private void checkAccess(Long id, User user) {
        List<Long> owner = jdbc.queryForList("SELECT user_id FROM aadhaar_documents WHERE id = ?", Long.class, id);
        if (owner.isEmpty()) {
            throw new ResourceNotFoundException("Aadhaar document not found with id: " + id);
        }
        boolean allowed = switch (user.getRole()) {
            case ADMIN -> true;
            case TENANT -> owner.get(0).equals(user.getId());
            case OWNER -> !jdbc.queryForList("SELECT a.id FROM aadhaar_documents a WHERE a.id = ? AND " + OWNER_SCOPE,
                    Long.class, id, user.getId()).isEmpty();
            default -> false;
        };
        if (!allowed) {
            throw new AccessDeniedException("You do not have access to this KYC document");
        }
    }

    private User user(String email) {
        return userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    static boolean isPdf(byte[] data) {
        return data != null && data.length >= 5
                && data[0] == '%' && data[1] == 'P' && data[2] == 'D' && data[3] == 'F' && data[4] == '-';
    }

    private static String safeFileName(String original) {
        String name = original == null ? "" : original.replaceAll(".*[/\\\\]", "").replaceAll("[^A-Za-z0-9._ -]", "_").trim();
        if (name.isEmpty()) name = "aadhaar.pdf";
        return name.length() > 120 ? name.substring(name.length() - 120) : name;
    }

    // ---- UIDAI Aadhaar validation: 12 digits, first digit 2-9, last digit is a Verhoeff check digit.

    private static final int[][] D = {
            {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}, {1, 2, 3, 4, 0, 6, 7, 8, 9, 5}, {2, 3, 4, 0, 1, 7, 8, 9, 5, 6},
            {3, 4, 0, 1, 2, 8, 9, 5, 6, 7}, {4, 0, 1, 2, 3, 9, 5, 6, 7, 8}, {5, 9, 8, 7, 6, 0, 4, 3, 2, 1},
            {6, 5, 9, 8, 7, 1, 0, 4, 3, 2}, {7, 6, 5, 9, 8, 2, 1, 0, 4, 3}, {8, 7, 6, 5, 9, 3, 2, 1, 0, 4},
            {9, 8, 7, 6, 5, 4, 3, 2, 1, 0}};
    private static final int[][] P = {
            {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}, {1, 5, 7, 6, 2, 8, 3, 0, 9, 4}, {5, 8, 0, 3, 7, 9, 6, 1, 4, 2},
            {8, 9, 1, 6, 0, 4, 3, 5, 2, 7}, {9, 4, 5, 3, 1, 2, 7, 8, 0, 6}, {4, 2, 8, 6, 5, 7, 3, 9, 0, 1},
            {2, 7, 9, 3, 8, 0, 6, 4, 1, 5}, {7, 0, 4, 6, 9, 1, 3, 2, 5, 8}};

    static boolean isValidAadhaar(String digits) {
        if (digits == null || !digits.matches("[2-9]\\d{11}")) return false;
        int c = 0;
        for (int i = 0; i < digits.length(); i++) {
            c = D[c][P[i % 8][digits.charAt(digits.length() - 1 - i) - '0']];
        }
        return c == 0;
    }
}
