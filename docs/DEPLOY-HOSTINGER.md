# Deploy BookMyDoc on Hostinger Premium Web Hosting

BookMyDoc is a **Laravel + Inertia/React** app. Hostinger Premium supports PHP/MySQL only (no Node runtime). Build frontend assets on your machine, then upload the built files.

## Requirements

- PHP 8.2+ (set in hPanel → Advanced → PHP Configuration)
- Extensions: `intl`, `gd`, `mbstring`, `zip`, `pdo_mysql`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath`, `fileinfo`
- MySQL database (create in hPanel)
- SSH access (Premium includes limited SSH)

## 1. Prepare release locally

```bash
composer install --no-dev --optimize-autoloader
npm ci
npm run build
```

Upload the project (excluding `node_modules`, `.git`, and local `.env`) via Git, File Manager, or FTP.

## 2. Document root

Point the domain document root to the Laravel `public/` folder.

**Option A (recommended):** set domain root to `/public_html/public` (or move contents of `public/` into `public_html` and place the rest of Laravel one level above, then update paths).

**Option B - `public_html/index.php` bootstrap:** keep Laravel in `~/domains/yourdomain.com/laravel` and set `public_html` files to load from there. Typical Hostinger layout:

```
~/domains/yourdomain.com/
  laravel/          # full Laravel app
  public_html/      # copy of laravel/public OR symlink
```

If you copy `public/` into `public_html`, edit `public_html/index.php` paths:

```php
require __DIR__.'/../laravel/vendor/autoload.php';
$app = require_once __DIR__.'/../laravel/bootstrap/app.php';
```

## 3. Environment

Copy `.env.example` to `.env` on the server and set:

```env
APP_NAME=BookMyDoc
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=your_db_name
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_password

SESSION_DRIVER=database
QUEUE_CONNECTION=database
CACHE_STORE=database
FILESYSTEM_DISK=local

LOG_CHANNEL=stack
```

Then via SSH:

```bash
cd ~/domains/yourdomain.com/laravel
php artisan key:generate
php artisan migrate --force
php artisan db:seed --force   # optional demo data
php artisan storage:link
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

## 4. Permissions

```bash
chmod -R 775 storage bootstrap/cache
```

## 5. Cron (required)

In hPanel → Advanced → Cron Jobs, add:

```
* * * * * cd /home/USER/domains/yourdomain.com/laravel && php artisan schedule:run >> /dev/null 2>&1
```

Optional queue worker (if your plan allows long processes; otherwise use `php artisan queue:work --stop-when-empty` in cron every minute):

```
* * * * * cd /home/USER/domains/yourdomain.com/laravel && php artisan queue:work --stop-when-empty --max-time=50
```

## 6. SSL

Enable free SSL in hPanel → Security → SSL.

Force HTTPS in `.env` (`APP_URL=https://...`) and optionally in `AppServiceProvider`:

```php
if (app()->environment('production')) {
    URL::forceScheme('https');
}
```

## 7. Demo logins (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Superadmin | superadmin@bookmydoc.test | password |
| Clinic admin | admin@demo-hospital.test | password |
| Doctor | doctor@demo-hospital.test | password |
| Reception | reception@demo-hospital.test | password |
| Patient | patient@demo-hospital.test | password |

Tenant URL path: `/t/demo-hospital`

## 8. Updates

1. Build assets locally (`npm run build`)
2. Upload changed PHP/JS build files
3. `composer install --no-dev`
4. `php artisan migrate --force`
5. `php artisan config:cache && php artisan route:cache`

## Limits on Premium

- No Node.js server - assets must be pre-built
- Limited CPU/RAM - keep reports paginated; avoid heavy exports at peak hours
- Prefer single MySQL database (row-level multi-tenancy is already used)
- Upgrade to **Business** or **VPS** when you need more resources or background workers
