const { validationResult } = require('express-validator');
const pool = require('../config/db');
const appEvents = require('../events/appEvents');
const { verifyVehicleOwnership } = require('./vehicleController');

async function list(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const [rows] = await pool.query(
    'SELECT * FROM repair_records WHERE vehicle_id = ? ORDER BY repair_date DESC',
    [req.params.id]
  );
  res.json(rows);
}

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const { repair_date, issue_description, part_replaced, cost, workshop } = req.body;

  const [result] = await pool.query(
    `INSERT INTO repair_records (vehicle_id, repair_date, issue_description, part_replaced, cost, workshop)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.params.id, repair_date, issue_description, part_replaced || null, cost || 0, workshop || null]
  );

  const [rows] = await pool.query('SELECT * FROM repair_records WHERE id = ?', [result.insertId]);
  const record = rows[0];

  appEvents.emit('repair:added', { vehicleId: parseInt(req.params.id, 10), repairRecord: record });
  res.status(201).json(record);
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const [existing] = await pool.query(
    'SELECT * FROM repair_records WHERE id = ? AND vehicle_id = ?',
    [req.params.recordId, req.params.id]
  );
  if (existing.length === 0) return res.status(404).json({ error: 'Repair record not found' });

  const r = existing[0];
  const { repair_date, issue_description, part_replaced, cost, workshop } = req.body;

  await pool.query(
    `UPDATE repair_records SET repair_date=?, issue_description=?, part_replaced=?, cost=?, workshop=? WHERE id=?`,
    [
      repair_date ?? r.repair_date,
      issue_description ?? r.issue_description,
      part_replaced ?? r.part_replaced,
      cost ?? r.cost,
      workshop ?? r.workshop,
      req.params.recordId,
    ]
  );

  const [rows] = await pool.query('SELECT * FROM repair_records WHERE id = ?', [req.params.recordId]);
  res.json(rows[0]);
}

async function remove(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const [result] = await pool.query(
    'DELETE FROM repair_records WHERE id = ? AND vehicle_id = ?',
    [req.params.recordId, req.params.id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Repair record not found' });
  res.status(204).send();
}

module.exports = { list, create, update, remove };
