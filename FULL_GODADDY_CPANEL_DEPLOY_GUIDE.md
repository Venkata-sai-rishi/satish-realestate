# Full GoDaddy cPanel Deployment Guide (Laravel API + React App)

This is a production guide for deploying this project on GoDaddy cPanel with:

- Backend: `backend-laravel-api` (Laravel)
- Frontend: `frontend-react-app` (Vite/React static build)
- Domain setup: same domain, API under `/api` route through Laravel

## 1) Prerequisites

- cPanel hosting plan that supports:
  - PHP 8.2+
  - SSH access (recommended)
  - Composer
  - MySQL/MariaDB
  - Cron jobs
- Bridge credentials ready:
  - `BRIDGE_SERVER_TOKEN`
  - `BRIDGE_BASE_URL`

## 2) Prepare Local Build

### Frontend

In `frontend-react-app/.env.production`:

```env
VITE_API_URL=/api
```

Build:

```bash
cd frontend-react-app
npm ci
npm run build
```

### Backend

Ensure Laravel env values are ready for production (DB, APP_KEY, MAIL, BRIDGE token).

## 3) Create Database in cPanel

1. Open **MySQL Databases**.
2. Create database (example: `satish_realestate`).
3. Create DB user and set strong password.
4. Add user to DB with **ALL PRIVILEGES**.
5. Save DB host/name/user/password for `.env`.

## 4) Upload Project

Recommended structure:

- `~/satish-realestate/backend-laravel-api` (private app code)
- `~/public_html` (public web root)

Upload via File Manager or SFTP:

- Upload backend project outside `public_html`.
- Upload frontend build files from `frontend-react-app/dist/*` into `public_html/`.

## 5) Point Web Root to Laravel Public (two options)

### Option A (best): subdomain or separate app root

If GoDaddy lets you set document root to Laravel `public`, point API domain/subdomain root to:

`~/satish-realestate/backend-laravel-api/public`

### Option B (common cPanel shared hosting)

Keep frontend in `public_html`, then route `/api` to Laravel using rewrite:

1. Copy Laravel `public/index.php` and `.htaccess` into `public_html/api/`.
2. Edit `public_html/api/index.php` paths to backend location.

Example:

```php
require __DIR__.'/../../satish-realestate/backend-laravel-api/vendor/autoload.php';
$app = require_once __DIR__.'/../../satish-realestate/backend-laravel-api/bootstrap/app.php';
```

## 6) Install Laravel Dependencies (SSH)

```bash
cd ~/satish-realestate/backend-laravel-api
composer install --no-dev --optimize-autoloader
cp .env.example .env
php artisan key:generate
```

Set `.env` (important keys):

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=your_db
DB_USERNAME=your_user
DB_PASSWORD=your_password

CACHE_DRIVER=file
QUEUE_CONNECTION=sync
SESSION_DRIVER=file

BRIDGE_SERVER_TOKEN=your_server_token
BRIDGE_BASE_URL=https://api.bridgedataoutput.com/api/v2/OData/fmls
```

Then:

```bash
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

## 7) File Permissions

Set write permissions:

- `storage/`
- `bootstrap/cache/`

Typical:

```bash
chmod -R 775 storage bootstrap/cache
```

## 8) Cron Jobs (critical)

In cPanel > Cron Jobs add:

### Laravel scheduler

```bash
* * * * * /usr/local/bin/php /home/CPANEL_USER/satish-realestate/backend-laravel-api/artisan schedule:run >> /dev/null 2>&1
```

This enables automated Bridge sync every 10 minutes (configured in `routes/console.php`).

## 9) SSL + Domain

1. Enable SSL in cPanel (AutoSSL or GoDaddy SSL).
2. Force HTTPS in `.htaccess` at `public_html`.
3. Verify API CORS settings in Laravel `config/cors.php` for your domain.

## 10) Health Checks After Deploy

- Open site home page.
- Test API:
  - `https://yourdomain.com/api/mls/listings?city=Cumming`
- Login admin and open:
  - `/admin/bridge-sync`
- Trigger manual sync and verify run appears.

## 11) Realtime Notifications in Admin

- Admin Bridge Sync page polls server every 8 seconds.
- Shows latest run status and displays toast notifications on:
  - sync completed
  - sync failed

## 12) Common GoDaddy Issues

- **500 error**: check `storage/logs/laravel.log`, verify `APP_KEY`, DB credentials, permissions.
- **Composer not available**: use local build + upload `vendor` (last resort).
- **Route 404 for `/api`**: verify rewrite rules and `api/index.php` path mapping.
- **Long sync timeout via browser**: use scheduler/CLI command instead of HTTP trigger.

## 13) Recommended Production Upgrades

- Use Redis cache if your plan supports it
- Use queue worker (instead of sync queue) for async jobs
- Add uptime monitoring (UptimeRobot/Better Stack)
- Daily DB backups
