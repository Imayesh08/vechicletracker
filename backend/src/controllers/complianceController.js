const { validationResult } = require('express-validator');
const pool = require('../config/db');
const { verifyVehicleOwnership } = require('./vehicleController');

async function getInsurance(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const [rows] = await pool.query('SELECT * FROM insurance_details WHERE vehicle_id = ?', [
    req.params.id,
  ]);
  res.json(rows[0] || null);
}

async function upsertInsurance(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const { provider, policy_number, start_date, expiry_date, premium_amount } = req.body;
  const documentPath = req.file ? req.file.path : undefined;

  const [existing] = await pool.query('SELECT * FROM insurance_details WHERE vehicle_id = ?', [
    req.params.id,
  ]);

  if (existing.length > 0) {
    const e = existing[0];
    await pool.query(
      `UPDATE insurance_details SET provider=?, policy_number=?, start_date=?, expiry_date=?, premium_amount=?, document_path=COALESCE(?, document_path) WHERE vehicle_id=?`,
      [
        provider ?? e.provider,
        policy_number ?? e.policy_number,
        start_date ?? e.start_date,
        expiry_date ?? e.expiry_date,
        premium_amount ?? e.premium_amount,
        documentPath ?? null,
        req.params.id,
      ]
    );
  } else {
    await pool.query(
      `INSERT INTO insurance_details (vehicle_id, provider, policy_number, start_date, expiry_date, premium_amount, document_path)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.params.id,
        provider,
        policy_number,
        start_date,
        expiry_date,
        premium_amount || 0,
        documentPath || null,
      ]
    );
  }

  const [rows] = await pool.query('SELECT * FROM insurance_details WHERE vehicle_id = ?', [
    req.params.id,
  ]);
  res.json(rows[0]);
}

async function getPuc(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const [rows] = await pool.query('SELECT * FROM puc_details WHERE vehicle_id = ?', [req.params.id]);
  res.json(rows[0] || null);
}

async function upsertPuc(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const { certificate_number, issue_date, expiry_date } = req.body;
  const documentPath = req.file ? req.file.path : undefined;

  const [existing] = await pool.query('SELECT * FROM puc_details WHERE vehicle_id = ?', [
    req.params.id,
  ]);

  if (existing.length > 0) {
    const e = existing[0];
    await pool.query(
      `UPDATE puc_details SET certificate_number=?, issue_date=?, expiry_date=?, document_path=COALESCE(?, document_path) WHERE vehicle_id=?`,
      [
        certificate_number ?? e.certificate_number,
        issue_date ?? e.issue_date,
        expiry_date ?? e.expiry_date,
        documentPath ?? null,
        req.params.id,
      ]
    );
  } else {
    await pool.query(
      `INSERT INTO puc_details (vehicle_id, certificate_number, issue_date, expiry_date, document_path)
       VALUES (?, ?, ?, ?, ?)`,
      [req.params.id, certificate_number, issue_date, expiry_date, documentPath || null]
    );
  }

  const [rows] = await pool.query('SELECT * FROM puc_details WHERE vehicle_id = ?', [req.params.id]);
  res.json(rows[0]);
}

module.exports = { getInsurance, upsertInsurance, getPuc, upsertPuc };
