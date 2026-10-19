-- ==============================================================
-- StayNest V5 Migration: Aadhaar KYC documents
-- One uploaded Aadhaar PDF per tenant, reviewed by an owner/admin.
-- Only the last 4 digits of the Aadhaar number are stored.
-- ==============================================================

CREATE TABLE IF NOT EXISTS aadhaar_documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    aadhaar_last4 CHAR(4) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_data MEDIUMBLOB NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    reject_reason VARCHAR(255),
    reviewed_by BIGINT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    reviewed_at TIMESTAMP NULL,
    CONSTRAINT fk_aadhaar_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_aadhaar_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_aadhaar_status CHECK (status IN ('PENDING', 'VERIFIED', 'REJECTED'))
);

CREATE INDEX idx_aadhaar_status ON aadhaar_documents(status);
