const { validationResult } = require('express-validator');
const pool = require('../config/db');
const config = require('../config');
const appEvents = require('../events/appEvents');
const { verifyVehicleOwnership } = require('./vehicleController');

function addMonths(dateStr, months) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

async function list(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const [rows] = await pool.query(
    'SELECT * FROM service_records WHERE vehicle_id = ? ORDER BY service_date DESC',
    [req.params.id]
  );
  res.json(rows);
}

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const {
    service_date,
    mileage_at_service,
    description,
    cost,
    service_center,
    next_service_due_date,
    next_service_due_mileage,
  } = req.body;

  const dueDate =
    next_service_due_date ||
    addMonths(service_date, config.reminderThresholds.service.defaultIntervalMonths);
  const dueMileage =
    next_service_due_mileage ||
    mileage_at_service + config.reminderThresholds.service.defaultIntervalKm;

  const [result] = await pool.query(
    `INSERT INTO service_records
     (vehicle_id, service_date, mileage_at_service, description, cost, service_center, next_service_due_date, next_service_due_mileage)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.params.id,
      service_date,
      mileage_at_service,
      description,
      cost || 0,
      service_center || null,
      dueDate,
      dueMileage,
    ]
  );

  if (mileage_at_service > vehicle.current_mileage) {
    await pool.query('UPDATE vehicles SET current_mileage = ? WHERE id = ?', [
      mileage_at_service,
      req.params.id,
    ]);
  }

  const [rows] = await pool.query('SELECT * FROM service_records WHERE id = ?', [result.insertId]);
  const record = rows[0];

  appEvents.emit('service:added', { vehicleId: parseInt(req.params.id, 10), serviceRecord: record });
  res.status(201).json(record);
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const [existing] = await pool.query(
    'SELECT * FROM service_records WHERE id = ? AND vehicle_id = ?',
    [req.params.recordId, req.params.id]
  );
  if (existing.length === 0) return res.status(404).json({ error: 'Service record not found' });

  const r = existing[0];
  const {
    service_date,
    mileage_at_service,
    description,
    cost,
    service_center,
    next_service_due_date,
    next_service_due_mileage,
  } = req.body;

  await pool.query(
    `UPDATE service_records SET service_date=?, mileage_at_service=?, description=?, cost=?, service_center=?, next_service_due_date=?, next_service_due_mileage=? WHERE id=?`,
    [
      service_date ?? r.service_date,
      mileage_at_service ?? r.mileage_at_service,
      description ?? r.description,
      cost ?? r.cost,
      service_center ?? r.service_center,
      next_service_due_date ?? r.next_service_due_date,
      next_service_due_mileage ?? r.next_service_due_mileage,
      req.params.recordId,
    ]
  );

  const [rows] = await pool.query('SELECT * FROM service_records WHERE id = ?', [req.params.recordId]);
  res.json(rows[0]);
}

async function remove(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const [result] = await pool.query(
    'DELETE FROM service_records WHERE id = ? AND vehicle_id = ?',
    [req.params.recordId, req.params.id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Service record not found' });
  res.status(204).send();
}

module.exports = { list, create, update, remove };
