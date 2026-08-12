/**
 * Standalone reminder engine for Vehicle Service Tracker.
 * Thresholds are centralized in config.reminderThresholds for easy tuning.
 */
const config = require('../config');
const pool = require('../config/db');
const appEvents = require('../events/appEvents');

const THRESHOLDS = config.reminderThresholds;

function parseDate(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = String(dateStr).split('T')[0].split('-').map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  return isNaN(date.getTime()) ? null : date;
}

function daysBetween(from, to) {
  const ms = to.getTime() - from.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Determine badge status: valid | expiring_soon | expired
 */
function getExpiryStatus(expiryDate, warningDays = [30, 7], today = new Date()) {
  const expiry = parseDate(expiryDate);
  if (!expiry) return { status: 'unknown', label: 'Unknown', daysRemaining: null };

  const daysRemaining = daysBetween(today, expiry);

  if (daysRemaining < 0) {
    return { status: 'expired', label: 'Expired', daysRemaining };
  }

  const maxWarning = Math.max(...warningDays);
  if (daysRemaining <= maxWarning) {
    return { status: 'expiring_soon', label: 'Expiring Soon', daysRemaining };
  }

  return { status: 'valid', label: 'Valid', daysRemaining };
}

/**
 * Check if service reminder should trigger.
 * Trigger if today >= next_service_due_date - 14 days
 * OR current_mileage >= next_service_due_mileage - 500 km
 */
function checkServiceDue(serviceRecord, currentMileage, today = new Date()) {
  const { daysBeforeDue, kmBeforeDue } = THRESHOLDS.service;
  const triggers = [];

  const dueDate = parseDate(serviceRecord.next_service_due_date);
  if (dueDate) {
    const reminderStart = addDays(dueDate, -daysBeforeDue);
    if (today >= reminderStart) {
      const daysRemaining = daysBetween(today, dueDate);
      triggers.push({
        type: 'service',
        reason: 'date',
        dueDate: serviceRecord.next_service_due_date,
        daysRemaining,
        overdue: daysRemaining < 0,
        message: daysRemaining < 0
          ? `Service overdue by ${Math.abs(daysRemaining)} day(s)`
          : `Service due in ${daysRemaining} day(s) (${serviceRecord.next_service_due_date})`,
      });
    }
  }

  const dueMileage = serviceRecord.next_service_due_mileage;
  if (dueMileage != null && currentMileage != null) {
    const kmRemaining = dueMileage - currentMileage;
    if (currentMileage >= dueMileage - kmBeforeDue) {
      triggers.push({
        type: 'service',
        reason: 'mileage',
        dueMileage,
        kmRemaining,
        overdue: kmRemaining < 0,
        message: kmRemaining < 0
          ? `Service overdue by ${Math.abs(kmRemaining)} km`
          : `Service due in ${kmRemaining} km (at ${dueMileage} km)`,
      });
    }
  }

  if (triggers.length === 0) return null;

  const overdue = triggers.some((t) => t.overdue);
  return {
    type: 'service',
    status: overdue ? 'expired' : 'expiring_soon',
    label: overdue ? 'Overdue' : 'Due Soon',
    triggers,
    message: triggers.map((t) => t.message).join('; '),
  };
}

function checkInsuranceExpiry(insurance, today = new Date()) {
  if (!insurance) return null;
  const expiryStatus = getExpiryStatus(
    insurance.expiry_date,
    THRESHOLDS.insurance.warningDays,
    today
  );

  if (expiryStatus.status === 'valid') return null;

  return {
    type: 'insurance',
    status: expiryStatus.status === 'expired' ? 'expired' : 'expiring_soon',
    label: expiryStatus.label,
    daysRemaining: expiryStatus.daysRemaining,
    message:
      expiryStatus.status === 'expired'
        ? `Insurance expired on ${insurance.expiry_date}`
        : `Insurance expires in ${expiryStatus.daysRemaining} day(s) (${insurance.expiry_date})`,
  };
}

function checkPucExpiry(puc, today = new Date()) {
  if (!puc) return null;
  const expiryStatus = getExpiryStatus(puc.expiry_date, THRESHOLDS.puc.warningDays, today);

  if (expiryStatus.status === 'valid') return null;

  return {
    type: 'puc',
    status: expiryStatus.status === 'expired' ? 'expired' : 'expiring_soon',
    label: expiryStatus.label,
    daysRemaining: expiryStatus.daysRemaining,
    message:
      expiryStatus.status === 'expired'
        ? `PUC expired on ${puc.expiry_date}`
        : `PUC expires in ${expiryStatus.daysRemaining} day(s) (${puc.expiry_date})`,
  };
}

function formatISODate(date) {
  if (!date) return null;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildBadges(vehicle, latestService, insurance, puc, today = new Date()) {
  return {
    service: latestService
      ? checkServiceDue(latestService, vehicle.current_mileage, today) || {
          status: 'valid',
          label: 'Valid',
          message: latestService.next_service_due_date
            ? `Next service due ${latestService.next_service_due_date}`
            : 'Service up to date',
        }
      : { status: 'expiring_soon', label: 'No Service Record', message: 'Add a service record' },
    insurance: insurance
      ? checkInsuranceExpiry(insurance, today) || {
          status: 'valid',
          label: 'Valid',
          message: `Valid until ${insurance.expiry_date}`,
        }
      : { status: 'expiring_soon', label: 'Not Set', message: 'Add insurance details' },
    puc: puc
      ? checkPucExpiry(puc, today) || {
          status: 'valid',
          label: 'Valid',
          message: `Valid until ${puc.expiry_date}`,
        }
      : { status: 'expiring_soon', label: 'Not Set', message: 'Add PUC details' },
  };
}

function buildActiveReminders(vehicle, latestService, insurance, puc, today = new Date()) {
  const active = evaluateVehicleReminders(vehicle, latestService, insurance, puc, today);
  const badges = buildBadges(vehicle, latestService, insurance, puc, today);

  // Surface missing-data warnings as active reminders too
  if (!latestService) {
    active.push({
      type: 'service',
      status: 'expiring_soon',
      label: 'Missing',
      message: badges.service.message,
    });
  }
  if (!insurance) {
    active.push({
      type: 'insurance',
      status: 'expiring_soon',
      label: 'Not Set',
      message: badges.insurance.message,
    });
  }
  if (!puc) {
    active.push({
      type: 'puc',
      status: 'expiring_soon',
      label: 'Not Set',
      message: badges.puc.message,
    });
  }

  return active;
}

async function syncVehicleReminders(vehicleId, activeReminders) {
  await pool.query('DELETE FROM reminders WHERE vehicle_id = ?', [vehicleId]);

  for (const reminder of activeReminders) {
    const dueDate =
      reminder.dueDate ||
      reminder.triggers?.find((t) => t.dueDate)?.dueDate ||
      null;
    const dueMileage =
      reminder.dueMileage ||
      reminder.triggers?.find((t) => t.dueMileage)?.dueMileage ||
      null;

    await pool.query(
      `INSERT INTO reminders (vehicle_id, type, due_date, due_mileage, status, message)
       VALUES (?, ?, ?, ?, 'pending', ?)`,
      [vehicleId, reminder.type, dueDate, dueMileage, reminder.message]
    );

    appEvents.emit('reminder:due', {
      vehicleId,
      type: reminder.type,
      message: reminder.message,
      status: reminder.status,
    });
  }
}

function getBadgeStatus(reminder) {
  if (!reminder) return { status: 'valid', label: 'Valid', className: 'badge-valid' };
  const map = {
    valid: { status: 'valid', label: 'Valid', className: 'badge-valid' },
    expiring_soon: { status: 'expiring_soon', label: 'Expiring Soon', className: 'badge-warning' },
    expired: { status: 'expired', label: 'Expired', className: 'badge-danger' },
  };
  return map[reminder.status] || map.valid;
}

/**
 * Evaluate all reminders for a single vehicle (pure logic, no DB).
 */
function evaluateVehicleReminders(vehicle, latestService, insurance, puc, today = new Date()) {
  const reminders = [];

  if (latestService) {
    const serviceReminder = checkServiceDue(latestService, vehicle.current_mileage, today);
    if (serviceReminder) reminders.push(serviceReminder);
  }

  const insuranceReminder = checkInsuranceExpiry(insurance, today);
  if (insuranceReminder) reminders.push(insuranceReminder);

  const pucReminder = checkPucExpiry(puc, today);
  if (pucReminder) reminders.push(pucReminder);

  return reminders;
}

/**
 * Process reminders for all vehicles and emit events for newly due items.
 */
async function processAllReminders(today = new Date()) {
  const [vehicles] = await pool.query('SELECT * FROM vehicles');
  const allReminders = [];

  for (const vehicle of vehicles) {
    const [services] = await pool.query(
      `SELECT * FROM service_records WHERE vehicle_id = ? ORDER BY service_date DESC LIMIT 1`,
      [vehicle.id]
    );
    const [insuranceRows] = await pool.query(
      'SELECT * FROM insurance_details WHERE vehicle_id = ?',
      [vehicle.id]
    );
    const [pucRows] = await pool.query('SELECT * FROM puc_details WHERE vehicle_id = ?', [
      vehicle.id,
    ]);

    const latestService = services[0] || null;
    const insurance = insuranceRows[0] || null;
    const puc = pucRows[0] || null;

    const active = buildActiveReminders(vehicle, latestService, insurance, puc, today);
    await syncVehicleReminders(vehicle.id, active);

    for (const reminder of active) {
      allReminders.push({ vehicleId: vehicle.id, vehicle, ...reminder });
    }
  }

  return allReminders;
}

/**
 * Get reminders for a specific vehicle (on-demand for dashboard).
 */
async function getVehicleReminders(vehicleId, today = new Date()) {
  const [vehicles] = await pool.query('SELECT * FROM vehicles WHERE id = ?', [vehicleId]);
  if (vehicles.length === 0) return [];

  const vehicle = vehicles[0];
  const [services] = await pool.query(
    `SELECT * FROM service_records WHERE vehicle_id = ? ORDER BY service_date DESC LIMIT 1`,
    [vehicleId]
  );
  const [insuranceRows] = await pool.query(
    'SELECT * FROM insurance_details WHERE vehicle_id = ?',
    [vehicleId]
  );
  const [pucRows] = await pool.query('SELECT * FROM puc_details WHERE vehicle_id = ?', [
    vehicleId,
  ]);

  const latestService = services[0] || null;
  const insurance = insuranceRows[0] || null;
  const puc = pucRows[0] || null;

  const active = buildActiveReminders(vehicle, latestService, insurance, puc, today);
  const badges = buildBadges(vehicle, latestService, insurance, puc, today);

  // Sync to DB on dashboard load (on-demand per spec)
  await syncVehicleReminders(vehicleId, active);

  return { active, badges, vehicle };
}

module.exports = {
  THRESHOLDS,
  parseDate,
  daysBetween,
  addDays,
  getExpiryStatus,
  checkServiceDue,
  checkInsuranceExpiry,
  checkPucExpiry,
  getBadgeStatus,
  buildBadges,
  buildActiveReminders,
  evaluateVehicleReminders,
  processAllReminders,
  getVehicleReminders,
  syncVehicleReminders,
};
