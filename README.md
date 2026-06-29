# Saniwa POS

First-version web POS for a sanitaryware showroom. It includes a React/Vite frontend and a Node.js/Express backend prepared for SQL Account Malaysia REST API integration.

## Status

The app is in first-version implementation. SQL Account calls run in mock mode by default so the scanner, cart, member discount, and invoice flow can be tested before live credentials are added.

## Quick Start

Requirements:

- Node.js 20.11 or newer
- npm

Install dependencies:

```sh
npm install
```

Copy environment files:

```sh
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Start backend:

```sh
npm run dev:backend
```

Start frontend in another terminal:

```sh
npm run dev:frontend
```

Default local URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

Default demo login:

- Username: `admin`
- Password: `admin123`

## Test

```sh
npm test
npm run build
```

## SQL Account Mode

Mock mode is enabled by default:

```env
SQL_ACCOUNT_MOCK=true
```

For live SQL Account API use, set `SQL_ACCOUNT_MOCK=false` and configure the SQL Account base URL, access key, secret key, region, and service values in `backend/.env`.

See [docs/live-sql-account-connection.md](docs/live-sql-account-connection.md) for the live connection checklist.
