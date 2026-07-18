# BookMyDoc

Multi-tenant hospital & clinic management SaaS - appointments, OPD/IPD, billing, pharmacy, labs, and more. Built for **Hostinger Premium** (PHP + MySQL shared hosting).

![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?logo=php&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![License](https://img.shields.io/badge/license-Proprietary-lightgrey)

## Features

| Area | Modules |
|------|---------|
| **Public marketplace** | City listing, doctor search/filters, guest booking, UPI proof upload |
| **Platform** | Superadmin, plans, multi-tenant clinics (`/t/{slug}`) |
| **Front desk** | Patients (MRN), appointments, staff roles, online payment review |
| **Clinical** | OPD (vitals, Rx), IPD (wards/beds), pathology & radiology |
| **Billing** | Charges, invoices, payments (cash/card/UPI) |
| **Pharmacy** | Medicines, stock in/out/bad stock |
| **Operations** | HR, leave, attendance, duty roster, inventory, blood bank, ambulance, birth/death, notices |
| **Growth** | TPA, referrals, CMS pages, live consult links, branches |
| **Patient portal** | Own appointments & invoices |

Tenant data is isolated with `tenant_id` + global scopes (single MySQL database - fits Hostinger Premium’s DB limits).

## Tech stack

- **Backend:** Laravel 13, Inertia.js, Spatie Permission, DomPDF
- **Frontend:** React 18, TypeScript, Tailwind CSS
- **Database:** MySQL (production) / SQLite (local default)
- **Hosting target:** Hostinger Premium Web Hosting (no Node runtime on server)

## Quick start

### Requirements

- PHP 8.2+, Composer, Node.js 20+, npm

### Install

```bash
git clone https://github.com/YOUR_USERNAME/bookmydoc.git
cd bookmydoc

composer install
cp .env.example .env
php artisan key:generate

# Local SQLite (default)
touch database/database.sqlite
php artisan migrate --seed

npm install
npm run build
php artisan serve
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) for the **public marketplace** (cities & doctors).

Guest booking flow: pick doctor → book (no login) → pay UPI → upload screenshot → clinic reviews under **Online payments**.

For hot reload during development:

```bash
npm run dev
```

## Demo accounts

Password for all: `password`

| Role | Email | URL |
|------|-------|-----|
| Superadmin | `superadmin@bookmydoc.test` | `/superadmin` |
| Clinic admin | `admin@demo-hospital.test` | `/t/demo-hospital` |
| Doctor | `doctor@demo-hospital.test` | `/t/demo-hospital` |
| Reception | `reception@demo-hospital.test` | `/t/demo-hospital` |
| Patient | `patient@demo-hospital.test` | `/t/demo-hospital/patient` |

## Project structure

```
bookmydoc/
├── app/
│   ├── Http/Controllers/SuperAdmin/   # Platform admin
│   ├── Http/Controllers/Tenant/       # Clinic HMS modules
│   ├── Models/                        # Eloquent + BelongsToTenant
│   └── Support/TenantContext.php      # Request-scoped tenancy
├── database/migrations/
├── resources/js/Pages/                # Inertia React pages
├── routes/web.php
└── docs/DEPLOY-HOSTINGER.md
```

## Scripts

| Command | Description |
|---------|-------------|
| `php artisan serve` | Local PHP server |
| `npm run dev` | Vite dev server |
| `npm run build` | Production assets → `public/build` |
| `php artisan migrate --seed` | Schema + demo data |
| `php artisan test` | Feature tests (tenant isolation + marketplace booking) |

## Deploy on Hostinger Premium

Assets must be **built on your machine** (Premium has no Node.js).

1. Create MySQL database in hPanel  
2. Upload the app; point document root to Laravel `public/`  
3. Configure `.env` (MySQL, `APP_URL`, `SESSION_DRIVER=database`, `QUEUE_CONNECTION=database`, `CACHE_STORE=database`)  
4. SSH:

```bash
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
```

5. Cron: `* * * * * php artisan schedule:run`

Full checklist: [docs/DEPLOY-HOSTINGER.md](docs/DEPLOY-HOSTINGER.md)

## Environment

Key `.env` values:

```env
APP_NAME=BookMyDoc
APP_URL=https://your-domain.com

DB_CONNECTION=mysql
DB_HOST=localhost
DB_DATABASE=...
DB_USERNAME=...
DB_PASSWORD=...

SESSION_DRIVER=database
QUEUE_CONNECTION=database
CACHE_STORE=database
```

## Security notes

- Public registration is disabled; clinics are created by superadmin  
- Cross-tenant access is blocked in middleware + covered by tests  
- Set `APP_DEBUG=false` in production and use HTTPS  

## Roadmap / polish

Command palette, deeper role dashboards, Razorpay/Stripe for SaaS subscriptions, QR attendance, and expanded report suite can be layered on the existing module APIs.

## License

Proprietary - all rights reserved. Not affiliated with Smart Hospital / QDOCS; feature inspiration only, original codebase and UI.
