const pool = require('../config/db');
const { verifyVehicleOwnership } = require('./vehicleController');
const { getVehicleReminders } = require('../services/reminderService');

async function getExpenses(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const { from, to, category } = req.query;
  let query = 'SELECT * FROM expenses_view WHERE vehicle_id = ?';
  const params = [req.params.id];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }
  if (from) {
    query += ' AND expense_date >= ?';
    params.push(from);
  }
  if (to) {
    query += ' AND expense_date <= ?';
    params.push(to);
  }
  query += ' ORDER BY expense_date DESC';

  const [rows] = await pool.query(query, params);

  const total = rows.reduce((sum, r) => sum + parseFloat(r.amount), 0);
  const byCategory = rows.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + parseFloat(r.amount);
    return acc;
  }, {});

  const byMonth = rows.reduce((acc, r) => {
    const month = r.expense_date.substring(0, 7);
    acc[month] = (acc[month] || 0) + parseFloat(r.amount);
    return acc;
  }, {});

  res.json({
    expenses: rows,
    summary: {
      total,
      byCategory,
      byMonth: Object.entries(byMonth)
        .map(([month, amount]) => ({ month, amount }))
        .sort((a, b) => a.month.localeCompare(b.month)),
      count: rows.length,
    },
  });
}

async function getReminders(req, res) {
  const vehicle = await verifyVehicleOwnership(req.params.id, req.user.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const reminders = await getVehicleReminders(req.params.id);
  res.json(reminders);
}

module.exports = { getExpenses, getReminders };
