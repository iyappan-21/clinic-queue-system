-- Optional reference schema for Supabase PostgreSQL.
-- Spring Boot (spring.jpa.hibernate.ddl-auto=update) automatically creates these tables on startup,
-- and DataSeeder automatically inserts the default Front Desk and two Doctor accounts.

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('FRONT_DESK', 'DOCTOR')),
    specialty VARCHAR(120),
    room_number VARCHAR(32),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS daily_queue_counters (
    queue_date DATE PRIMARY KEY,
    last_number INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS queue_entries (
    id BIGSERIAL PRIMARY KEY,
    queue_date DATE NOT NULL,
    queue_number INTEGER NOT NULL,
    queue_code VARCHAR(16) NOT NULL,
    patient_name VARCHAR(120) NOT NULL,
    patient_age INTEGER NOT NULL,
    patient_mobile VARCHAR(20) NOT NULL,
    doctor_id BIGINT NOT NULL REFERENCES users(id),
    registered_by_id BIGINT NOT NULL REFERENCES users(id),
    status VARCHAR(24) NOT NULL CHECK (status IN ('WAITING', 'IN_CONSULTATION', 'DONE')),
    registered_at TIMESTAMPTZ NOT NULL,
    called_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    CONSTRAINT uk_queue_date_number UNIQUE (queue_date, queue_number)
);

CREATE INDEX IF NOT EXISTS idx_queue_entries_date_doctor_status
    ON queue_entries (queue_date, doctor_id, status);
