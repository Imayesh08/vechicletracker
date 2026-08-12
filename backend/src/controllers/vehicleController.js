const { validationResult } = require('express-validator');
const pool = require('../config/db');

async function verifyVehicleOwnership(vehicleId, userId) {
  const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ? AND user_id = ?', [
    vehicleId,
    userId,
  ]);
  return rows[0] || null;
}

async function list(req, res) {
  const [rows] = await pool.query(
    `SELECT v.*,
      (SELECT service_date FROM service_records WHERE vehicle_id = v.id ORDER BY service_date DESC LIMIT 1) AS last_service_date,
      (SELECT next_service_due_date FROM service_records WHERE vehicle_id = v.id ORDER BY service_date DESC LIMIT 1) AS next_service_due_date,
      (SELECT cost FROM service_records WHERE vehicle_id = v.id ORDER BY service_date DESC LIMIT 1) AS last_service_cost
     FROM vehicles v WHERE v.user_id = ? ORDER BY v.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
}

async function getOne(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
  res.json(vehicle);
}

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { make, model, registration_number, purchase_date, current_mileage } = req.body;
  const [result] = await pool.query(
    'INSERT INTO vehicles (user_id, make, model, registration_number, purchase_date, current_mileage) VALUES (?, ?, ?, ?, ?, ?)',
    [req.user.id, make, model, registration_number, purchase_date || null, current_mileage || 0]
  );

  const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const { make, model, registration_number, purchase_date, current_mileage } = req.body;
  await pool.query(
    'UPDATE vehicles SET make=?, model=?, registration_number=?, purchase_date=?, current_mileage=? WHERE id=?',
    [
      make ?? vehicle.make,
      model ?? vehicle.model,
      registration_number ?? vehicle.registration_number,
      purchase_date ?? vehicle.purchase_date,
      current_mileage ?? vehicle.current_mileage,
      req.params.id,
    ]
  );

  const [rows] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
  res.json(rows[0]);
}

async function remove(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  await pool.query('DELETE FROM vehicles WHERE id = ?', [req.params.id]);
  res.status(204).send();
}

module.exports = { list, getOne, create, update, remove, verifyVehicleOwnership };
