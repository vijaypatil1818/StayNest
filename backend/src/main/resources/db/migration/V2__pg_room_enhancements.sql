-- ==============================================================
-- StayNest V2 Migration: PG & Room Schema Enhancements
-- Adds supporting attributes for richer PG and Room presentations
-- ==============================================================

ALTER TABLE pgs ADD COLUMN tagline VARCHAR(255);
ALTER TABLE pgs ADD COLUMN contact_number VARCHAR(20);
ALTER TABLE pgs ADD COLUMN rules TEXT;
ALTER TABLE pgs ADD COLUMN images TEXT;
ALTER TABLE pgs ADD COLUMN check_in_time VARCHAR(20);
ALTER TABLE pgs ADD COLUMN check_out_time VARCHAR(20);
ALTER TABLE pgs ADD COLUMN status VARCHAR(20) DEFAULT 'ACTIVE';

ALTER TABLE rooms ADD COLUMN type VARCHAR(30) DEFAULT 'SINGLE';
ALTER TABLE rooms ADD COLUMN security_deposit DECIMAL(10, 2) DEFAULT 0.00;
ALTER TABLE rooms ADD COLUMN amenities TEXT;
ALTER TABLE rooms ADD COLUMN images TEXT;
ALTER TABLE rooms ADD COLUMN description TEXT;
