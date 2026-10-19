package com.staynest.service;

import com.staynest.entity.User;
import com.staynest.entity.UserRole;
import com.staynest.exception.ResourceNotFoundException;
import com.staynest.repository.UserRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.SqlParameterValue;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.sql.Timestamp;
import java.sql.Types;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Tenant KYC: three documents, each a PDF plus an identifying number.
 *
 *   AADHAAR, PAN - uploaded by the tenant, validated automatically, then reviewed by an owner/admin.
 *   POLICE       - the tenant police-verification clearance. In practice the landlord files this
 *                  with the police, so the owner/admin uploads it and it is recorded as VERIFIED.
 *
 * Automatic checks: Aadhaar = 12 digits, first digit 2-9, UIDAI Verhoeff check digit.
 * PAN = official 10-character format with 'P' (individual) as the holder type.
 * Every file must actually be a PDF (magic bytes) and at most 2 MB. Identity numbers are stored masked.
 *
 * Plain JDBC rather than a JPA entity: keeps the PDF BLOB out of Hibernate's schema validation
 * and out of every user load. ponytail: PDFs in MySQL, move to object storage at scale.
 */
@Service
public class KycService {

    public enum DocType { AADHAAR, PAN, POLICE }

    static final long MAX_BYTES = 2L * 1024 * 1024;

    public record KycDoc(Long id, Long userId, String tenantName, String tenantEmail, String docType,
                         String numberMasked, String fileName, String status, String rejectReason,
                         LocalDateTime uploadedAt, LocalDateTime reviewedAt) {}

    public record TenantKyc(Long userId, String name, String email, KycDoc aadhaar, KycDoc pan, KycDoc police,
                            boolean fullyVerified) {}

    public record KycFile(String fileName, byte[] data) {}

    private static final String SELECT =
            "SELECT a.id, a.user_id, u.name, u.email, a.doc_type, a.doc_number_masked, a.file_name, a.status, " +
            "a.reject_reason, a.uploaded_at, a.reviewed_at FROM kyc_documents a JOIN users u ON u.id = a.user_id ";

    /** True when tenant `?` has a booking in a PG owned by owner `?`. */
    private static final String TENANT_OF_OWNER =
            "EXISTS (SELECT 1 FROM bookings b JOIN pgs p ON p.id = b.pg_id WHERE b.tenant_id = %s AND p.owner_id = ?)";
    private static final String DOC_OWNER_SCOPE = String.format(TENANT_OF_OWNER, "a.user_id");

    private static final RowMapper<KycDoc> ROW = (rs, n) -> new KycDoc(
            rs.getLong("id"), rs.getLong("user_id"), rs.getString("name"), rs.getString("email"),
            rs.getString("doc_type"), rs.getString("doc_number_masked"), rs.getString("file_name"),
            rs.getString("status"), rs.getString("reject_reason"), time(rs.getTimestamp("uploaded_at")),
            time(rs.getTimestamp("reviewed_at")));

    private final JdbcTemplate jdbc;
    private final UserRepository userRepository;

    public KycService(JdbcTemplate jdbc, UserRepository userRepository) {
        this.jdbc = jdbc;
        this.userRepository = userRepository;
    }

    @Transactional
    public KycDoc upload(String email, String typeName, String number, MultipartFile file, Long tenantId) {
        User actor = user(email);
        DocType type = type(typeName);

        User subject;
        boolean recordedByStaff = type == DocType.POLICE;
        if (recordedByStaff) {
            if (actor.getRole() != UserRole.OWNER && actor.getRole() != UserRole.ADMIN) {
                throw new AccessDeniedException("Police verification is recorded by the PG owner or an admin");
            }
            if (tenantId == null) throw new IllegalArgumentException("tenantId is required for police verification");
            subject = userRepository.findById(tenantId)
                    .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + tenantId));
            if (subject.getRole() != UserRole.TENANT) throw new IllegalArgumentException("Police verification is for tenants only");
            if (actor.getRole() == UserRole.OWNER && !tenantOfOwner(subject.getId(), actor.getId())) {
                throw new AccessDeniedException("You can only record police verification for tenants of your own PGs");
            }
        } else {
            if (actor.getRole() != UserRole.TENANT) {
                throw new AccessDeniedException("Only tenants submit their own " + label(type));
            }
            subject = actor;
        }

        String masked = validateNumber(type, number);
        byte[] data = readPdf(file);

        // One document of each type per tenant: re-uploading replaces it (and resets a tenant upload to PENDING).
        jdbc.update("DELETE FROM kyc_documents WHERE user_id = ? AND doc_type = ?", subject.getId(), type.name());
        jdbc.update("INSERT INTO kyc_documents (user_id, doc_type, doc_number_masked, file_name, file_data, status, " +
                        "uploaded_by, reviewed_by, reviewed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                subject.getId(), type.name(), masked, safeFileName(file.getOriginalFilename()), data,
                recordedByStaff ? "VERIFIED" : "PENDING", actor.getId(),
                new SqlParameterValue(Types.BIGINT, recordedByStaff ? actor.getId() : null),
                new SqlParameterValue(Types.TIMESTAMP, recordedByStaff ? Timestamp.valueOf(LocalDateTime.now()) : null));
        return jdbc.query(SELECT + "WHERE a.user_id = ? AND a.doc_type = ?", ROW, subject.getId(), type.name()).get(0);
    }

    @Transactional(readOnly = true)
    public KycDoc mine(String email, String typeName) {
        User user = user(email);
        return docFor(user, type(typeName));
    }

    @Transactional(readOnly = true)
    public List<KycDoc> mineAll(String email) {
        User user = user(email);
        return Arrays.stream(DocType.values()).map(t -> docFor(user, t)).toList();
    }

    @Transactional(readOnly = true)
    public List<KycDoc> list(String email, String typeName) {
        User user = user(email);
        DocType type = type(typeName);
        String order = " ORDER BY CASE a.status WHEN 'PENDING' THEN 0 ELSE 1 END, a.uploaded_at DESC";
        return switch (user.getRole()) {
            case ADMIN -> jdbc.query(SELECT + "WHERE a.doc_type = ?" + order, ROW, type.name());
            case OWNER -> jdbc.query(SELECT + "WHERE a.doc_type = ? AND " + DOC_OWNER_SCOPE + order, ROW, type.name(), user.getId());
            default -> throw new AccessDeniedException("Only owners and admins review KYC documents");
        };
    }

    /** Every tenant the caller manages, with the status of all three documents. */
    @Transactional(readOnly = true)
    public List<TenantKyc> registry(String email) {
        User user = user(email);
        List<Map<String, Object>> tenants;
        List<KycDoc> docs;
        switch (user.getRole()) {
            case ADMIN -> {
                tenants = jdbc.queryForList("SELECT id, name, email FROM users WHERE role = 'TENANT' ORDER BY name");
                docs = jdbc.query(SELECT, ROW);
            }
            case OWNER -> {
                tenants = jdbc.queryForList("SELECT u.id, u.name, u.email FROM users u WHERE u.role = 'TENANT' AND "
                        + String.format(TENANT_OF_OWNER, "u.id") + " ORDER BY u.name", user.getId());
                docs = jdbc.query(SELECT + "WHERE " + DOC_OWNER_SCOPE, ROW, user.getId());
            }
            default -> throw new AccessDeniedException("Only owners and admins can view the KYC registry");
        }
        Map<Long, Map<String, KycDoc>> byUser = new HashMap<>();
        for (KycDoc d : docs) byUser.computeIfAbsent(d.userId(), k -> new HashMap<>()).put(d.docType(), d);

        List<TenantKyc> out = new ArrayList<>();
        for (Map<String, Object> t : tenants) {
            Long id = ((Number) t.get("id")).longValue();
            Map<String, KycDoc> d = byUser.getOrDefault(id, Map.of());
            boolean all = Arrays.stream(DocType.values())
                    .allMatch(x -> d.containsKey(x.name()) && "VERIFIED".equals(d.get(x.name()).status()));
            out.add(new TenantKyc(id, (String) t.get("name"), (String) t.get("email"),
                    d.get("AADHAAR"), d.get("PAN"), d.get("POLICE"), all));
        }
        return out;
    }

    @Transactional(readOnly = true)
    public KycFile file(Long id, String typeName, String email) {
        User user = user(email);
        checkAccess(id, type(typeName), user);
        return jdbc.queryForObject("SELECT file_name, file_data FROM kyc_documents WHERE id = ?",
                (rs, n) -> new KycFile(rs.getString("file_name"), rs.getBytes("file_data")), id);
    }

    @Transactional
    public KycDoc review(Long id, String typeName, String email, String status, String reason) {
        User user = user(email);
        if (user.getRole() != UserRole.ADMIN && user.getRole() != UserRole.OWNER) {
            throw new AccessDeniedException("Only owners and admins review KYC documents");
        }
        checkAccess(id, type(typeName), user);

        String decision = status == null ? "" : status.trim().toUpperCase();
        if (!decision.equals("VERIFIED") && !decision.equals("REJECTED")) {
            throw new IllegalArgumentException("Status must be VERIFIED or REJECTED");
        }
        String why = reason == null ? null : reason.trim();
        if (decision.equals("REJECTED") && (why == null || why.isEmpty())) {
            throw new IllegalArgumentException("Give the tenant a reason when rejecting a document");
        }
        jdbc.update("UPDATE kyc_documents SET status = ?, reject_reason = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?",
                decision, decision.equals("REJECTED") ? why : null, user.getId(), id);
        return jdbc.query(SELECT + "WHERE a.id = ?", ROW, id).get(0);
    }

    // ------------------------------------------------------------------ helpers

    private KycDoc docFor(User user, DocType type) {
        List<KycDoc> rows = jdbc.query(SELECT + "WHERE a.user_id = ? AND a.doc_type = ?", ROW, user.getId(), type.name());
        return rows.isEmpty()
                ? new KycDoc(null, user.getId(), user.getName(), user.getEmail(), type.name(), null, null, "NOT_SUBMITTED", null, null, null)
                : rows.get(0);
    }

    private void checkAccess(Long id, DocType type, User user) {
        List<Map<String, Object>> rows = jdbc.queryForList("SELECT user_id, doc_type FROM kyc_documents WHERE id = ?", id);
        if (rows.isEmpty() || !type.name().equals(rows.get(0).get("doc_type"))) {
            throw new ResourceNotFoundException(label(type) + " document not found with id: " + id);
        }
        Long subject = ((Number) rows.get(0).get("user_id")).longValue();
        boolean allowed = switch (user.getRole()) {
            case ADMIN -> true;
            case TENANT -> subject.equals(user.getId());
            case OWNER -> tenantOfOwner(subject, user.getId());
            default -> false;
        };
        if (!allowed) throw new AccessDeniedException("You do not have access to this KYC document");
    }

    private boolean tenantOfOwner(Long tenantId, Long ownerId) {
        return Boolean.TRUE.equals(jdbc.queryForObject("SELECT " + String.format(TENANT_OF_OWNER, "?"), Boolean.class, tenantId, ownerId));
    }

    private User user(String email) {
        return userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private static DocType type(String name) {
        try {
            return DocType.valueOf(name.trim().toUpperCase());
        } catch (RuntimeException e) {
            throw new IllegalArgumentException("Unknown KYC document type: " + name + " (use aadhaar, pan or police)");
        }
    }

    private static String label(DocType t) {
        return switch (t) { case AADHAAR -> "Aadhaar"; case PAN -> "PAN"; case POLICE -> "police verification"; };
    }

    /** Validates the number for its document type and returns what is safe to store and display. */
    static String validateNumber(DocType type, String raw) {
        String v = raw == null ? "" : raw.trim();
        switch (type) {
            case AADHAAR -> {
                String digits = v.replaceAll("[\\s-]", "");
                if (!isValidAadhaar(digits)) throw new IllegalArgumentException(
                        "Invalid Aadhaar number. It must be 12 digits, cannot start with 0 or 1, and must pass the UIDAI checksum.");
                return "XXXX-XXXX-" + digits.substring(8);
            }
            case PAN -> {
                String pan = v.replaceAll("\\s", "").toUpperCase();
                if (!isValidPan(pan)) throw new IllegalArgumentException(
                        "Invalid PAN. It must look like ABCPE1234F: 5 letters, 4 digits, 1 letter, with P as the 4th letter for an individual.");
                return "XXXXXX" + pan.substring(6);
            }
            default -> {
                if (!v.matches("[A-Za-z0-9/ -]{3,40}")) throw new IllegalArgumentException(
                        "Enter the police verification reference number (3-40 letters, digits, / or -)");
                return v;
            }
        }
    }

    private static byte[] readPdf(MultipartFile file) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("Please attach the document as a PDF");
        if (file.getSize() > MAX_BYTES) throw new IllegalArgumentException("The PDF must be 2 MB or smaller");
        byte[] data;
        try {
            data = file.getBytes();
        } catch (IOException e) {
            throw new IllegalArgumentException("Could not read the uploaded file");
        }
        // Check the bytes, not the browser-supplied content type or file extension.
        if (!isPdf(data)) throw new IllegalArgumentException("The uploaded file is not a PDF");
        return data;
    }

    static boolean isPdf(byte[] d) {
        return d != null && d.length >= 5 && d[0] == '%' && d[1] == 'P' && d[2] == 'D' && d[3] == 'F' && d[4] == '-';
    }

    private static String safeFileName(String original) {
        String name = original == null ? "" : original.replaceAll(".*[/\\\\]", "").replaceAll("[^A-Za-z0-9._ -]", "_").trim();
        if (name.isEmpty()) name = "document.pdf";
        return name.length() > 120 ? name.substring(name.length() - 120) : name;
    }

    private static LocalDateTime time(Timestamp t) {
        return t == null ? null : t.toLocalDateTime();
    }

    /** Income Tax PAN: AAAAA9999A; 4th letter is the holder type, which must be P (individual) for a tenant. */
    static boolean isValidPan(String pan) {
        return pan != null && pan.matches("[A-Z]{3}P[A-Z][0-9]{4}[A-Z]");
    }

    // ---- UIDAI Aadhaar: 12 digits, first digit 2-9, last digit is a Verhoeff check digit.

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
