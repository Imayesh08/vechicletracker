const express = require('express');
const cors = require('cors');
const path = require('path');
const cron = require('node-cron');
const config = require('./config');
const authRoutes = require('./routes/auth');
const vehicleRoutes = require('./routes/vehicles');
const { errorHandler } = require('./middleware/errorHandler');
const appEvents = require('./events/appEvents');
const { processAllReminders } = require('./services/reminderService');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../', config.uploadDir)));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', app: 'Vehicle Service Tracker API' });
});

app.get('/', (_req, res) => {
  res.json({
    message: 'Vehicle Service Tracker API is running',
    frontend: 'http://localhost:5173',
    docs: 'See docs/openapi.yaml for API endpoints',
    endpoints: {
      health: 'GET /health',
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      vehicles: 'GET /api/vehicles (requires JWT)',
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);

app.use(errorHandler);

// Event listeners (demonstrates EventEmitter usage)
appEvents.on('service:added', ({ vehicleId, serviceRecord }) => {
  console.log(`[Event] service:added — vehicle ${vehicleId}, record ${serviceRecord.id}`);
});

appEvents.on('repair:added', ({ vehicleId, repairRecord }) => {
  console.log(`[Event] repair:added — vehicle ${vehicleId}, record ${repairRecord.id}`);
});

appEvents.on('reminder:due', ({ vehicleId, type, message, status }) => {
  console.log(`[Event] reminder:due — vehicle ${vehicleId}, type ${type}, status ${status}: ${message}`);
});

// Scheduled reminder processing via node-cron
cron.schedule(config.cronSchedule, async () => {
  console.log('[Cron] Running daily reminder check...');
  try {
    const reminders = await processAllReminders();
    console.log(`[Cron] Processed ${reminders.length} active reminder(s)`);
  } catch (err) {
    console.error('[Cron] Reminder check failed:', err.message);
  }
});

const PORT = config.port;
app.listen(PORT, async () => {
  console.log(`Vehicle Service Tracker API running on http://localhost:${PORT}`);
  try {
    const reminders = await processAllReminders();
    console.log(`[Startup] Processed ${reminders.length} active reminder(s)`);
  } catch (err) {
    console.error('[Startup] Reminder check failed:', err.message);
  }
});

module.exports = app;
