require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT, 10) || 3001,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'vehicle_service_tracker',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_change_in_production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  cronSchedule: process.env.CRON_SCHEDULE || '0 8 * * *',
  reminderThresholds: {
    service: {
      daysBeforeDue: 14,
      kmBeforeDue: 500,
      defaultIntervalMonths: 6,
      defaultIntervalKm: 10000,
    },
    insurance: {
      warningDays: [30, 7],
    },
    puc: {
      warningDays: [15, 3],
    },
  },
};
