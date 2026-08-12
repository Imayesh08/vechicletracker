# Vehicle Service Tracker — Setup Guide

A full-stack web application for tracking vehicle service life, repairs, expenses, insurance/PUC compliance, and automated reminders.

**Frontend:** React (Vite SPA)  
**Backend:** Node.js + Express (with raw HTTP demo module)  
**Database:** MySQL

---

## Prerequisites

- **Node.js** 18+ and npm
- **MySQL** 8.0+
- Git (optional)

---

## 1. Database Setup

```bash
# Create database and tables
mysql -u root -p < database/schema.sql
```

Or use the migration script:

```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials
npm install
npm run db:migrate
npm run db:seed
```

The seed script creates a demo user and Hyundai i20 sample data:

| Field | Value |
|---|---|
| Email | `demo@vehicletracker.com` |
| Password | `demo1234` |
| Vehicle | Hyundai i20 |
| Last Service | 12/07/2026 |
| Next Service | 12/01/2027 |
| Mileage | 42,500 km |
| Last Cost | ₹4,200 |

---

## 2. Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=vehicle_service_tracker
JWT_SECRET=your_long_random_secret
```

Install and run:

```bash
npm install
npm run dev        # Development (nodemon)
# OR
npm start          # Production
```

### Raw HTTP Demo

Demonstrates core Node.js `http` module with manual routing, Buffers, and Streams:

```bash
npm run raw-demo
# curl http://localhost:3099/health
# curl http://localhost:3099/api/info
```

### Run Tests

```bash
npm test
```

Tests cover reminder logic edge cases (service-due, insurance-expiry, PUC-expiry).

---

## 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

The Vite dev server proxies `/api` requests to the backend at port 3001.

For production build:

```bash
npm run build
npm run preview
```

---

## 4. API Documentation

- **OpenAPI spec:** `docs/openapi.yaml`
- Import into Postman or Swagger UI for interactive testing
- Base URL: `http://localhost:3001`

### Key Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login (returns JWT) |
| GET | `/api/vehicles` | List vehicles |
| POST | `/api/vehicles/:id/service-records` | Add service |
| GET | `/api/vehicles/:id/expenses` | Expense report |
| GET | `/api/vehicles/:id/reminders` | Active reminders |

All vehicle endpoints require `Authorization: Bearer <token>` header.

---

## 5. Project Structure

```
├── backend/
│   ├── raw-http-demo.js          # Raw Node.js HTTP server demo
│   ├── src/
│   │   ├── config/               # App config + DB pool
│   │   ├── controllers/          # Route handlers
│   │   ├── events/               # EventEmitter (service:added, reminder:due)
│   │   ├── middleware/           # Auth, upload, error handling
│   │   ├── routes/               # Express routes
│   │   ├── services/
│   │   │   └── reminderService.js  # Standalone reminder engine
│   │   ├── validators/           # Input validation
│   │   └── server.js             # Express app entry point
│   ├── scripts/
│   │   ├── migrate.js
│   │   └── seed.js
│   └── tests/
│       └── reminderService.test.js
├── frontend/                     # React SPA (Vite)
│   └── src/
│       ├── api/                  # Fetch API client
│       ├── components/           # UI components
│       ├── context/              # Auth context
│       ├── pages/                # Login, Dashboard, VehicleDetail
│       └── styles/               # Global CSS
├── database/
│   └── schema.sql                # MySQL schema + expenses view
└── docs/
    └── openapi.yaml              # API specification
```

---

## 6. Reminder Engine

The reminder service (`backend/src/services/reminderService.js`) runs:

1. **On schedule** — daily via `node-cron` (configurable in `.env`)
2. **On demand** — when dashboard/vehicle detail loads

Thresholds (configurable in `backend/src/config/index.js`):

| Type | Trigger |
|---|---|
| Service | 14 days before due date OR 500 km before due mileage |
| Insurance | 30 days and 7 days before expiry |
| PUC | 15 days and 3 days before expiry |

Events emitted via `EventEmitter`:
- `service:added`
- `repair:added`
- `reminder:due`

---

## 7. Troubleshooting

**Database connection failed**
- Verify MySQL is running: `mysql -u root -p -e "SELECT 1"`
- Check credentials in `backend/.env`

**CORS errors**
- Ensure backend is running on port 3001
- Frontend dev server proxies API calls automatically

**JWT errors**
- Clear localStorage and re-login
- Check `JWT_SECRET` is set in `.env`

**Seed fails with FK errors**
- Run schema migration first: `npm run db:migrate`

---

## 8. Tech Choices & Assumptions

- **React** chosen over Angular for faster scaffolding with Vite
- **Expenses** computed via SQL view (`expenses_view`) rather than a separate table
- **Currency** formatted as INR (₹) throughout
- **Dates** stored as ISO in DB, displayed as DD/MM/YYYY in UI
- **jQuery** used only for modal fade animations (isolated usage)
- **File uploads** stored locally in `backend/uploads/` (Multer + disk storage)
- Default service interval: 6 months / 10,000 km when not specified
