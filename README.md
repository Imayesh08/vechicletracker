# Vehicle Service Tracker

A clean, professional full-stack web app for tracking vehicle service life — service history, repairs, expenses, insurance/PUC compliance, and automated reminders.

## Quick Start

```bash
# 1. Database
mysql -u root -p < database/schema.sql

# 2. Backend
cd backend && cp .env.example .env
# Edit .env with your MySQL password
npm install && npm run db:seed && npm run dev

# 3. Frontend (new terminal)
cd frontend && npm install && npm run dev
```

Open **http://localhost:5173** — login with `demo@vehicletracker.com` / `demo1234`

See [SETUP.md](SETUP.md) for full instructions.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite, Chart.js, jQuery (modals) |
| Backend | Node.js (raw HTTP demo + Express) |
| Database | MySQL |
| Auth | JWT + bcrypt |

## Features

- Multi-vehicle support
- Service & repair history logging
- Expense tracking with Chart.js visualizations
- Insurance & PUC expiry tracking with status badges
- Automated service/insurance/PUC reminders (node-cron + EventEmitter)
- Document upload for insurance/PUC certificates
- Responsive card-based dashboard

## Demo Data

Hyundai i20 — Last service 12/07/2026, next due 12/01/2027, 42,500 km, last cost ₹4,200

## API Docs

OpenAPI spec at `docs/openapi.yaml`

## Tests

```bash
cd backend && npm test
```

Unit tests for reminder engine edge cases.
