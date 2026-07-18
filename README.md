# BookMyDoc
Connecting patients with doctors and simplifying appointments across cities

---
name: BookMyDoc SaaS HMS
overview: Build a multi-tenant hospital management SaaS inspired by Smart Hospital, with a modern interactive UI, using Laravel + Inertia/React + MySQL so it deploys cleanly on Hostinger Premium Web Hosting (PHP shared hosting — no Node runtime).
todos:
  - id: phase-0-scaffold
    content: Scaffold Laravel 12 + Inertia/React/TS/Tailwind; app shell + design system
    status: completed
  - id: phase-0-tenancy
    content: Single-DB multi-tenancy, path-based tenant routing, roles, superadmin, plans
    status: completed
  - id: phase-1-patients-appt
    content: Patients, appointments, doctor schedules, front-office flows
    status: completed
  - id: phase-1-opd-billing
    content: OPD visits/vitals/Rx, charges, invoices, payments, receipts
    status: completed
  - id: phase-1-patient-panel
    content: Patient portal + basic daily/collection reports
    status: completed
  - id: hostinger-deploy
    content: Hostinger Premium deploy docs, .env template, cron/queue setup
    status: completed
  - id: phase-2-plus
    content: Continue Phases 2–4 (IPD, pharmacy, labs, HR, CMS, etc.) after Phase 1 ships
    status: completed
isProject: false
---

# Clinic SaaS — Modern Smart Hospital Clone

## Hosting constraint (locked)

**Hostinger Premium Web Hosting does not run Node.js.** Stack must be PHP + MySQL.

| Constraint | Implication |
|---|---|
| No Node runtime | Backend = Laravel; frontend assets built locally/CI, uploaded as static files |
| Limited MySQL DBs (typically 2) | **Single-database multi-tenancy** with `tenant_id` on every business table — not DB-per-clinic |
| Shared CPU/RAM | Queue jobs via database driver; avoid Redis/Docker; keep reports paginated |
| SSH available | `composer install`, `php artisan migrate`, asset upload via Git/FTP |

**Recommended later upgrade:** Business plan (Node + more resources) or VPS if traffic/tenants grow. Architecture stays portable.

## Product model

- **Platform owner (superadmin):** create tenants, plans, billing for SaaS subscriptions, global feature flags
- **Tenant (clinic/hospital):** isolated data via `tenant_id`; own staff, patients, modules
- **Roles inside tenant:** Admin, Doctor, Nurse, Reception, Pharmacist, Lab, Accountant, Patient
- **Optional later:** multi-branch *within* a tenant (Smart Hospital multi-branch)

```mermaid
flowchart TB
  subgraph platform [Platform Layer]
    SuperAdmin[Superadmin]
    Plans[Plans and Billing]
  end
  subgraph app [Shared Laravel App]
    Auth[Auth and 2FA]
    TenantCtx[Tenant Context Middleware]
    Modules[HMS Modules]
  end
  subgraph data [Single MySQL Database]
    Tenants[(tenants)]
    Rows[(All tables with tenant_id)]
  end
  SuperAdmin --> Plans
  Plans --> Tenants
  Auth --> TenantCtx
  TenantCtx --> Modules
  Modules --> Rows
  Tenants --> Rows
```

## Tech stack (Hostinger-fit)

- **Backend:** Laravel 12 (PHP 8.2+)
- **Frontend:** Inertia.js + React + TypeScript + Tailwind CSS + shadcn/ui-style components
- **DB:** MySQL (Hostinger)
- **Auth:** Laravel Breeze/Fortify patterns + Spatie Permission (roles/permissions) + optional TOTP 2FA
- **Tenancy:** Custom lightweight tenancy (global scopes + middleware) — lighter than stancl/tenancy DB-per-tenant, which Premium cannot support
- **Realtime-ish UX:** Inertia partial reloads, polling where needed; chat/notifications via DB + polling (no WebSockets on shared hosting)
- **Files:** Local `storage/` + symlink (or Hostinger file manager); patient docs, reports PDFs via DomPDF/Browsershot-alternative (DomPDF only — no Chrome on shared)
- **Payments (tenant billing):** Stripe/Razorpay for SaaS subscriptions; in-clinic payments as recorded methods (cash/card/UPI) in Phase 1

## UX differentiators vs Smart Hospital

- Dense but calm clinical UI: keyboard shortcuts, command palette (patient/appt search), optimistic forms
- Role-based home dashboards (not one generic admin screen)
- Case-centric navigation: Patient → visits → OPD/IPD → billing in one timeline
- Inline drawers for quick actions (book appt, collect payment) without full page hops
- Accessible tables with saved filters; mobile-friendly reception flows

## Monorepo layout (greenfield)

```
clinic-saas/
  app/                 # Laravel
  resources/js/        # React + Inertia pages
  database/migrations/
  routes/
  docs/DEPLOY-HOSTINGER.md
```

## Module roadmap (near-full, phased)

Build in order so each phase is deployable.

### Phase 0 — Platform foundation
- Laravel + Inertia/React scaffold, design tokens, app shell
- `tenants`, `users`, `subscriptions`, `plans`
- Tenant registration / invite, subdomain or path routing (`/{tenant_slug}/...` — path-based is simpler on shared hosting than wildcards)
- Roles/permissions, audit log, system settings per tenant
- Superadmin panel

### Phase 1 — Core clinic (must-have HMS)
- Patients (MRN, demographics, allergies)
- Front office lite + Appointments + doctor schedule
- OPD visits, vitals, prescriptions
- Charges catalog + Billing (OPD invoices, payments, receipts)
- Basic reports (daily collection, appointment list)
- Patient panel (view appointments, bills)

### Phase 2 — Inpatient + diagnostics + pharmacy
- IPD admission, beds/wards, nurses notes, discharge
- Pharmacy (medicines, stock, sales, bad stock)
- Pathology + Radiology (tests, orders, reports, payments)
- Unified case ID billing (OPD/IPD)

### Phase 3 — Operations
- Human Resource (dept, designation, staff, leave, attendance)
- Duty roster + annual calendar
- Inventory (items, issue/return)
- Blood bank, Ambulance
- Birth/death records
- Front office (complaints, postal, call log)
- Messaging (email/SMS stubs + notice board)
- Certificates / ID cards
- Download center

### Phase 4 — Growth & parity
- TPA / insurance, Referral
- Front CMS (public hospital site + online appointment)
- Live consultation (Zoom/Google Meet links — no self-hosted WebRTC on shared)
- QR attendance
- Full report suite (finance, stock, balances)
- Multi-branch within tenant
- 2FA for staff/superadmin

## Data model essentials

Every tenant-owned table includes `tenant_id` + global scope. Core entities:

- `tenants`, `plans`, `subscriptions`
- `users`, `roles`, `permissions`, `model_has_roles`
- `patients`, `appointments`, `opd_visits`, `ipd_admissions`, `beds`, `wards`
- `charges`, `invoices`, `invoice_items`, `payments`
- `medicines`, `medicine_stocks`, `pharmacy_bills`
- `pathology_tests`, `pathology_reports`, `radiology_*` (same pattern)
- `staff_profiles`, `leaves`, `duty_rosters`
- `settings`, `notifications`, `audit_logs`

Enforce isolation in middleware: resolve tenant → bind to container → reject cross-tenant IDs.

## Hostinger deployment

1. Create MySQL DB + user in hPanel  
2. Upload release (Git deploy or ZIP) to `public_html` with Laravel `public/` as web root (or `public_html` → symlink to `public`)  
3. `.env`: `APP_URL`, DB creds, `QUEUE_CONNECTION=database`, `SESSION_DRIVER=database`, `CACHE_STORE=database`  
4. SSH: `composer install --no-dev`, `php artisan migrate --force`, `php artisan storage:link`, `php artisan config:cache`  
5. Build assets on your machine/CI: `npm ci && npm run build`, upload `public/build`  
6. Cron: `* * * * * php artisan schedule:run` (Hostinger cron)  
7. PHP 8.2+, enable `intl`, `gd`, `mbstring`, `zip`

Document this in `docs/DEPLOY-HOSTINGER.md`.

## Compliance / legal note

This is an original implementation inspired by Smart Hospital’s *feature surface* ([CodeCanyon listing](https://codecanyon.net/item/smart-hospital-hospital-management-system/23205038), [docs](https://smart-hospital.in/articles)). Do **not** copy their code, assets, or purchase-protected content. Use original schema, UI, and copy.

## Success criteria for first production cut

After Phase 1 on Premium hosting:

- Superadmin can create a clinic tenant and assign a plan  
- Clinic staff can register patients, book appointments, run OPD, generate/pay invoices  
- Patients see their own appointments/bills  
- No cross-tenant data leakage in automated tests  
- Deploy checklist works on Hostinger Premium

## Effort reality check

Near-full parity is a **multi-month** product. We implement Phase 0+1 first in this repo, then continue phases sequentially. Skipping foundation to “build all modules” will produce an unusable codebase on shared hosting.
