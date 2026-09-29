-- ==============================================================
-- StayNest V4 Migration: Rent & Payment Management Schema
-- Table: rent_payments
-- Tracks monthly rent invoices and payment transactions
-- for tenants across rooms and PG properties.
-- Matches frontend RentInvoice type (src/types/index.ts)
-- ==============================================================

CREATE TABLE IF NOT EXISTS rent_payments (
    id                 BIGINT AUTO_INCREMENT PRIMARY KEY,

    -- Core relationships
    tenant_id          BIGINT          NOT NULL,
    booking_id         BIGINT          NOT NULL,
    pg_id              BIGINT          NOT NULL,
    room_id            BIGINT          NOT NULL,

    -- Billing period (month name + year, matching frontend: month: string, year: number)
    billing_month      VARCHAR(20)     NOT NULL,
    billing_year       INT             NOT NULL,

    -- Amount breakdown (matching frontend fields)
    rent_amount        DECIMAL(10, 2)  NOT NULL DEFAULT 0.00,
    maintenance_amount DECIMAL(10, 2)  NOT NULL DEFAULT 0.00,
    electricity_amount DECIMAL(10, 2)  NOT NULL DEFAULT 0.00,
    total_amount       DECIMAL(10, 2)  NOT NULL DEFAULT 0.00,
    paid_amount        DECIMAL(10, 2)  NOT NULL DEFAULT 0.00,
    pending_amount     DECIMAL(10, 2)  NOT NULL DEFAULT 0.00,

    -- Dates
    due_date           DATE            NOT NULL,
    paid_date          DATE,

    -- Payment status (matching frontend InvoiceStatus: 'paid'|'pending'|'partially_paid'|'overdue')
    payment_status     VARCHAR(20)     NOT NULL DEFAULT 'PENDING',

    -- Payment reference (matching frontend: paymentMethod, transactionRef)
    payment_method     VARCHAR(20),
    transaction_ref    VARCHAR(100),

    -- Timestamps
    created_at         TIMESTAMP       DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at         TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,

    -- Foreign key constraints
    CONSTRAINT fk_rent_tenant    FOREIGN KEY (tenant_id)  REFERENCES users(id)     ON DELETE CASCADE,
    CONSTRAINT fk_rent_booking   FOREIGN KEY (booking_id) REFERENCES bookings(id)  ON DELETE CASCADE,
    CONSTRAINT fk_rent_pg        FOREIGN KEY (pg_id)      REFERENCES pgs(id)       ON DELETE CASCADE,
    CONSTRAINT fk_rent_room      FOREIGN KEY (room_id)    REFERENCES rooms(id)     ON DELETE CASCADE,

    -- Value constraints
    CONSTRAINT chk_rent_payment_status  CHECK (payment_status IN ('PENDING', 'PAID', 'PARTIALLY_PAID', 'OVERDUE')),
    CONSTRAINT chk_rent_payment_method  CHECK (payment_method IS NULL OR payment_method IN ('UPI', 'CARD', 'NET_BANKING', 'CASH')),
    CONSTRAINT chk_rent_amount          CHECK (rent_amount >= 0),
    CONSTRAINT chk_rent_maintenance     CHECK (maintenance_amount >= 0),
    CONSTRAINT chk_rent_electricity     CHECK (electricity_amount >= 0),
    CONSTRAINT chk_rent_total           CHECK (total_amount >= 0),
    CONSTRAINT chk_rent_paid            CHECK (paid_amount >= 0),
    CONSTRAINT chk_rent_pending         CHECK (pending_amount >= 0),
    CONSTRAINT chk_rent_year            CHECK (billing_year >= 2020)
);

-- Indexes for common query patterns
CREATE INDEX idx_rent_payments_tenant_id   ON rent_payments(tenant_id);
CREATE INDEX idx_rent_payments_booking_id  ON rent_payments(booking_id);
CREATE INDEX idx_rent_payments_pg_id       ON rent_payments(pg_id);
CREATE INDEX idx_rent_payments_room_id     ON rent_payments(room_id);
CREATE INDEX idx_rent_payments_status      ON rent_payments(payment_status);
CREATE INDEX idx_rent_payments_due_date    ON rent_payments(due_date);
CREATE INDEX idx_rent_payments_period      ON rent_payments(billing_year, billing_month);

-- Prevent duplicate invoices: one invoice per tenant per billing month/year
CREATE UNIQUE INDEX idx_rent_unique_invoice
    ON rent_payments(tenant_id, billing_month, billing_year);
