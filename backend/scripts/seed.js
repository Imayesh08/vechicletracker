/**
 * Seed script — creates demo user and Hyundai i20 sample data.
 * Run: npm run db:seed (after schema is applied)
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const config = require('../src/config');

async function seed() {
  const conn = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
  });

  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash('demo1234', 10);

  // Clear existing data (order matters for FK constraints)
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  await conn.query('TRUNCATE TABLE reminders');
  await conn.query('TRUNCATE TABLE service_records');
  await conn.query('TRUNCATE TABLE repair_records');
  await conn.query('TRUNCATE TABLE insurance_details');
  await conn.query('TRUNCATE TABLE puc_details');
  await conn.query('TRUNCATE TABLE vehicles');
  await conn.query('TRUNCATE TABLE users');
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');

  const [userResult] = await conn.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    ['Demo User', 'demo@vehicletracker.com', passwordHash]
  );
  const userId = userResult.insertId;

  const [vehicleResult] = await conn.query(
    'INSERT INTO vehicles (user_id, make, model, registration_number, purchase_date, current_mileage) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, 'Hyundai', 'i20', 'MH12AB1234', '2020-03-15', 42500]
  );
  const vehicleId = vehicleResult.insertId;

  await conn.query(
    `INSERT INTO service_records
     (vehicle_id, service_date, mileage_at_service, description, cost, service_center, next_service_due_date, next_service_due_mileage)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      vehicleId,
      '2026-07-12',
      42000,
      'Regular service — oil change, air filter, brake inspection',
      4200.0,
      'Hyundai Authorized Service Center, Pune',
      '2027-01-12',
      52000,
    ]
  );

  await conn.query(
    `INSERT INTO repair_records (vehicle_id, repair_date, issue_description, part_replaced, cost, workshop)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      vehicleId,
      '2025-11-20',
      'AC not cooling properly',
      'AC compressor relay',
      1800.0,
      'AutoCare Workshop, Pune',
    ]
  );

  await conn.query(
    `INSERT INTO insurance_details (vehicle_id, provider, policy_number, start_date, expiry_date, premium_amount)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [vehicleId, 'ICICI Lombard', 'ICICI-HYD-2026-001', '2026-04-01', '2027-03-31', 12500.0]
  );

  await conn.query(
    `INSERT INTO puc_details (vehicle_id, certificate_number, issue_date, expiry_date)
     VALUES (?, ?, ?, ?)`,
    [vehicleId, 'PUC-MH12-2026-789', '2026-06-01', '2026-12-01']
  );

  console.log('Seed complete!');
  console.log('');
  console.log('Demo credentials:');
  console.log('  Email:    demo@vehicletracker.com');
  console.log('  Password: demo1234');
  console.log('');
  console.log('Sample vehicle: Hyundai i20 (ID:', vehicleId + ')');
  console.log('  Last Service:  12/07/2026');
  console.log('  Next Service:  12/01/2027');
  console.log('  Mileage:       42,500 km');
  console.log('  Last Cost:     ₹4,200');

  await conn.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
