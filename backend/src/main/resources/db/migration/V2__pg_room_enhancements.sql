CREATE TABLE rooms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pg_id BIGINT NOT NULL,
    room_number VARCHAR(50) NOT NULL,
    floor INT NOT NULL,
    capacity INT NOT NULL,
    occupied_beds INT DEFAULT 0,
    rent DECIMAL(10,2) NOT NULL,
    status VARCHAR(30) DEFAULT 'AVAILABLE',
    type VARCHAR(30) DEFAULT 'double',
    security_deposit DECIMAL(10,2) DEFAULT 0,
    amenities TEXT,
    images TEXT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pg_id) REFERENCES pg_properties(id) ON DELETE CASCADE
);
