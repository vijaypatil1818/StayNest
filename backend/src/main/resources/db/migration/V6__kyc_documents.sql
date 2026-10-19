-- ==============================================================
-- StayNest V6 Migration: general KYC documents
-- Replaces aadhaar_documents with one table for AADHAAR, PAN and
-- POLICE (tenant police verification, recorded by the owner).
-- Existing Aadhaar submissions are carried over unchanged.
-- ==============================================================

CREATE TABLE IF NOT EXISTS kyc_documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    doc_type VARCHAR(10) NOT NULL,
    doc_number_masked VARCHAR(40) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_data MEDIUMBLOB NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    reject_reason VARCHAR(255),
    uploaded_by BIGINT,
    reviewed_by BIGINT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    reviewed_at TIMESTAMP NULL,
    CONSTRAINT fk_kyc_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_kyc_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_kyc_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_kyc_type CHECK (doc_type IN ('AADHAAR', 'PAN', 'POLICE')),
    CONSTRAINT chk_kyc_status CHECK (status IN ('PENDING', 'VERIFIED', 'REJECTED')),
    CONSTRAINT uq_kyc_user_type UNIQUE (user_id, doc_type)
);

CREATE INDEX idx_kyc_status ON kyc_documents(status);

INSERT INTO kyc_documents (user_id, doc_type, doc_number_masked, file_name, file_data, status,
                           reject_reason, uploaded_by, reviewed_by, uploaded_at, reviewed_at)
SELECT user_id, 'AADHAAR', CONCAT('XXXX-XXXX-', aadhaar_last4), file_name, file_data, status,
       reject_reason, user_id, reviewed_by, uploaded_at, reviewed_at
FROM aadhaar_documents;

DROP TABLE aadhaar_documents;
