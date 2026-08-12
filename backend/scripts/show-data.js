#!/usr/bin/env node
/**
 * Live database viewer — run after creating accounts/vehicles in the app
 * Usage: npm run db:show
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const config = require('../src/config');

async function showData() {
  const conn = await mysql.createConnection({
    host: config.db.host,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
  });

  console.log('\n📦 Vehicle Service Tracker — Live Database\n');
  console.log(`Database: ${config.db.database} @ ${config.db.host}\n`);

  const [users] = await conn.query('SELECT id, name, email, created_at FROM users ORDER BY id');
  console.log('── USERS (' + users.length + ') ──');
  console.table(users);

  const [vehicles] = await conn.query(
    'SELECT id, user_id, make, model, registration_number, current_mileage FROM vehicles ORDER BY id'
  );
  console.log('\n── VEHICLES (' + vehicles.length + ') ──');
  console.table(vehicles);

  const [services] = await conn.query(
    'SELECT id, vehicle_id, service_date, mileage_at_service, cost, description FROM service_records ORDER BY id'
  );
  console.log('\n── SERVICE RECORDS (' + services.length + ') ──');
  console.table(services);

  const [repairs] = await conn.query(
    'SELECT id, vehicle_id, repair_date, issue_description, cost FROM repair_records ORDER BY id'
  );
  console.log('\n── REPAIR RECORDS (' + repairs.length + ') ──');
  console.table(repairs);

  await conn.end();
  console.log('\n✓ Data read from live MySQL database\n');
}

showData().catch((err) => {
  console.error('Failed:', err.message);
  process.exit(1);
});
