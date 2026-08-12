#!/usr/bin/env node
/**
 * Test database connection — run: npm run db:test
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

async function test() {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'vehicle_service_tracker',
  };

  console.log('\nTesting MySQL connection...');
  console.log(`  Host:     ${config.host}:${config.port}`);
  console.log(`  User:     ${config.user}`);
  console.log(`  Password: ${config.password ? '**** (set)' : '(empty — likely the problem)'}`);
  console.log(`  Database: ${config.database}\n`);

  try {
    const conn = await mysql.createConnection(config);
    const [rows] = await conn.query('SELECT DATABASE() AS db, COUNT(*) AS users FROM users');
    console.log('✅ Connected successfully!');
    console.log(`   Database: ${rows[0].db}`);
    console.log(`   Users:    ${rows[0].users}\n`);
    await conn.end();
    process.exit(0);
  } catch (err) {
    console.log('❌ Connection failed:', err.message);
    if (err.message.includes('using password: NO') || err.message.includes('Access denied')) {
      console.log('\nFix: Open backend/.env and set your MySQL password:');
      console.log('  DB_PASSWORD=your_mysql_password\n');
      console.log('Then restart the backend: npm run dev\n');
    }
    process.exit(1);
  }
}

test();
