-- ==============================================================
-- StayNest Initial Database Schema Migration (V1)
-- Foundation Tables: users, pgs, rooms
-- ==============================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    role VARCHAR(30) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_user_role CHECK (role IN ('ADMIN', 'OWNER', 'TENANT', 'SECURITY'))
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- 2. PG Properties Table
CREATE TABLE IF NOT EXISTS pgs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    gender_type VARCHAR(20) NOT NULL,
    amenities TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_pg_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_pg_gender CHECK (gender_type IN ('MALE', 'FEMALE', 'UNISEX'))
);

CREATE INDEX idx_pgs_owner_id ON pgs(owner_id);
CREATE INDEX idx_pgs_city ON pgs(city);

-- 3. Rooms Table
CREATE TABLE IF NOT EXISTS rooms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pg_id BIGINT NOT NULL,
    room_number VARCHAR(30) NOT NULL,
    floor INT NOT NULL DEFAULT 1,
    capacity INT NOT NULL DEFAULT 1,
    occupied_beds INT NOT NULL DEFAULT 0,
    rent DECIMAL(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_room_pg FOREIGN KEY (pg_id) REFERENCES pgs(id) ON DELETE CASCADE,
    CONSTRAINT chk_room_status CHECK (status IN ('AVAILABLE', 'PARTIALLY_OCCUPIED', 'OCCUPIED', 'MAINTENANCE')),
    CONSTRAINT chk_room_occupancy CHECK (occupied_beds <= capacity AND occupied_beds >= 0),
    CONSTRAINT chk_room_rent CHECK (rent > 0)
);

CREATE INDEX idx_rooms_pg_id ON rooms(pg_id);
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE UNIQUE INDEX idx_rooms_pg_number ON rooms(pg_id, room_number);
