-- Vehicle Service Tracker — MySQL Schema
-- Run: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS vehicle_service_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vehicle_service_tracker;

-- Users
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- Vehicles
CREATE TABLE IF NOT EXISTS vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  make VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  registration_number VARCHAR(20) NOT NULL,
  purchase_date DATE,
  current_mileage INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_vehicles_user_id (user_id)
) ENGINE=InnoDB;

-- Service Records
CREATE TABLE IF NOT EXISTS service_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  service_date DATE NOT NULL,
  mileage_at_service INT NOT NULL,
  description TEXT NOT NULL,
  cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
  service_center VARCHAR(150),
  next_service_due_date DATE,
  next_service_due_mileage INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  INDEX idx_service_vehicle_id (vehicle_id),
  INDEX idx_service_date (service_date)
) ENGINE=InnoDB;

-- Repair Records
CREATE TABLE IF NOT EXISTS repair_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  repair_date DATE NOT NULL,
  issue_description TEXT NOT NULL,
  part_replaced VARCHAR(255),
  cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
  workshop VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  INDEX idx_repair_vehicle_id (vehicle_id),
  INDEX idx_repair_date (repair_date)
) ENGINE=InnoDB;

-- Insurance Details
CREATE TABLE IF NOT EXISTS insurance_details (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL UNIQUE,
  provider VARCHAR(100) NOT NULL,
  policy_number VARCHAR(50) NOT NULL,
  start_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  premium_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  document_path VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  INDEX idx_insurance_vehicle_id (vehicle_id),
  INDEX idx_insurance_expiry (expiry_date)
) ENGINE=InnoDB;

-- PUC Details
CREATE TABLE IF NOT EXISTS puc_details (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL UNIQUE,
  certificate_number VARCHAR(50) NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  document_path VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  INDEX idx_puc_vehicle_id (vehicle_id),
  INDEX idx_puc_expiry (expiry_date)
) ENGINE=InnoDB;

-- Reminders
CREATE TABLE IF NOT EXISTS reminders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  type ENUM('service', 'insurance', 'puc') NOT NULL,
  due_date DATE,
  due_mileage INT,
  status ENUM('pending', 'notified', 'done') NOT NULL DEFAULT 'pending',
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  INDEX idx_reminders_vehicle_id (vehicle_id),
  INDEX idx_reminders_status (status),
  INDEX idx_reminders_due_date (due_date),
  UNIQUE KEY uq_reminders_vehicle_type (vehicle_id, type)
) ENGINE=InnoDB;

-- Expenses view (aggregated from service, repair, insurance, puc)
CREATE OR REPLACE VIEW expenses_view AS
  SELECT
    sr.vehicle_id,
    'service' AS category,
    sr.cost AS amount,
    sr.service_date AS expense_date,
    sr.id AS reference_id,
    sr.description AS description
  FROM service_records sr
  UNION ALL
  SELECT
    rr.vehicle_id,
    'repair' AS category,
    rr.cost AS amount,
    rr.repair_date AS expense_date,
    rr.id AS reference_id,
    rr.issue_description AS description
  FROM repair_records rr
  UNION ALL
  SELECT
    ins.vehicle_id,
    'insurance' AS category,
    ins.premium_amount AS amount,
    ins.start_date AS expense_date,
    ins.id AS reference_id,
    CONCAT('Insurance - ', ins.provider) AS description
  FROM insurance_details ins
  UNION ALL
  SELECT
    puc.vehicle_id,
    'puc' AS category,
    0 AS amount,
    puc.issue_date AS expense_date,
    puc.id AS reference_id,
    CONCAT('PUC Certificate - ', puc.certificate_number) AS description
  FROM puc_details puc;
