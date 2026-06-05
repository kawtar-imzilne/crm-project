# Deployment & Local Setup

This document lists the recommended steps to prepare the environment, enable optional PHP extensions for exports, install dependencies and build/run the app.

## Prerequisites
- PHP >= 8.1 (project uses PHP 8.3 in dev environment)
- Composer
- Node 18+ and npm
- MySQL server available and configured in `.env`

## Enable PHP GD (Windows)
1. Open your `php.ini` (example: `C:\php\php.ini` or your XAMPP PHP: `C:\xampp\php\php.ini`).
2. Find and uncomment (or add) the line:

```ini
extension=gd
```

3. Restart your PHP-FPM / Apache / local server so PHP picks up extension changes.
4. Verify `php -m | findstr gd` or `php -r "echo extension_loaded('gd') ? 'ok' : 'missing';"`.

## Install server PHP packages (optional, recommended for XLSX/PDF exports)
If you want full XLSX and PDF export support, install the packages after enabling `ext-gd`:

```bash
composer require maatwebsite/excel "^3.1" barryvdh/laravel-dompdf --no-interaction
```

Notes:
- If `composer require` fails due to platform/ext constraints, enable the required PHP extensions first and retry.
- If your environment blocks these packages you can keep the current fallback (CSV/HTML). The application will generate CSV/HTML if the packages are not present.

## Backend setup (Laravel)
1. Copy `.env.example` to `.env` and update DB and mail settings.

```bash
cp .env.example .env
php artisan key:generate
```

2. Install PHP dependencies:

```bash
composer install --no-interaction --prefer-dist
```

3. Run migrations and seeders (data fixtures):

```bash
php artisan migrate --force
php artisan db:seed --class=DatabaseSeeder
```

4. Run tests (optional):

```bash
php artisan test
```

5. Serve the app (development):

```bash
php artisan serve
```

## Frontend setup (Vite + React)
1. Install node deps and start dev server:

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

2. Build for production:

```bash
npm run build
```

Notes:
- Dev server runs by default on port `5173` (may auto-increment if busy). The React app proxies API calls to the Laravel API path (`/api`) when configured — open the dev URL printed by Vite.

## Export endpoints & verification
- CSV export endpoint: `POST /api/widgets/{widget}/export?format=csv` (always supported via fallback)
- XLSX export endpoint: `POST /api/widgets/{widget}/export?format=xlsx` (requires `maatwebsite/excel`)
- PDF export endpoint: `POST /api/widgets/{widget}/export?format=pdf` (requires `barryvdh/laravel-dompdf` and `ext-gd`)

If XLSX/PDF packages are not installed, `ExportService` will fall back to CSV/HTML responses.

## Troubleshooting
- Composer fails with platform check: ensure PHP CLI uses the same `php.ini` with `ext-gd` enabled.
- Migration errors about tablespace (1813): ensure no orphan `.ibd` files in MySQL datadir for impacted tables; consult previous `tools` scripts used in this repo for DB cleanup.
- If Vite doesn't open automatically, open the Local URL printed by Vite (e.g. `http://localhost:5175/`).

## Quick checklist
- [ ] Set `.env` values and DB connection
- [ ] Enable `ext-gd` (Windows: edit `php.ini`)
- [ ] `composer install`
- [ ] `composer require` export packages (optional)
- [ ] `php artisan migrate --seed`
- [ ] `cd frontend && npm install && npm run dev`

---
If you want, I can also create a short shell/PowerShell script to automate the common dev setup steps for Windows. Do you want that? 
