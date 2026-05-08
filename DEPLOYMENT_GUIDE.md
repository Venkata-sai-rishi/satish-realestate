# 🚀 GoDaddy cPanel Deployment Guide
## Satish Kurelly Georgia Real Estate — Full Production Deployment

---

## PREREQUISITES CHECKLIST

Before starting, confirm you have:
- [ ] GoDaddy cPanel hosting with PHP 8.2 support
- [ ] MySQL database created in cPanel
- [ ] Bridge API token from Bridge Interactive
- [ ] Domain: kurelly.com (or your domain)
- [ ] SSH access OR cPanel File Manager access
- [ ] Node.js 18+ installed locally for building frontend

---

## PART 1 — MYSQL DATABASE SETUP

### Step 1.1 — Create Database in cPanel
1. Log in to GoDaddy cPanel
2. Navigate to **MySQL Databases**
3. Create a new database: `satish_realestate`
4. Create a new user: `satish_dbuser` with a strong password
5. Add user to database with **ALL PRIVILEGES**
6. Note down: database name, username, password

### Step 1.2 — Run Schema
1. In cPanel, open **phpMyAdmin**
2. Select your new database
3. Click the **SQL** tab
4. Open `DATABASE_SCHEMA.sql` from this project
5. Paste entire contents and click **Go**
6. Verify all 13 tables were created successfully

---

## PART 2 — BACKEND (LARAVEL) DEPLOYMENT

### Step 2.1 — Prepare Laravel on Your Local Machine
```bash
cd backend-laravel-api

# Install PHP dependencies
composer install --optimize-autoloader --no-dev

# Copy environment file
cp .env.example .env

# Edit .env — fill in ALL values:
# DB_DATABASE=satish_realestate
# DB_USERNAME=satish_dbuser
# DB_PASSWORD=your_database_password
# BRIDGE_API_TOKEN=your_bridge_api_token
# APP_URL=https://api.kurelly.com  (or your subdomain)
# FRONTEND_URL=https://kurelly.com
# AGENT_NOTIFICATION_EMAIL=satish.flex07@gmail.com

# Generate app key
php artisan key:generate

# Generate JWT secret
php artisan jwt:secret
```

### Step 2.2 — Choose Deployment Location

**Option A — Subdomain (Recommended)**
- Create subdomain `api.kurelly.com` in cPanel
- Point subdomain document root to `/public_html/api-backend/public`
- Upload Laravel to `/public_html/api-backend/`

**Option B — Subdirectory**
- Upload Laravel to `/public_html/api/`
- Frontend calls `https://kurelly.com/api/...`

### Step 2.3 — Upload Laravel via cPanel File Manager
1. Create a `.zip` of your `backend-laravel-api` folder
2. Upload to `public_html/api-backend/` (or your chosen path)
3. Extract the zip
4. Set folder permissions:
   - `storage/` → **755** recursively
   - `bootstrap/cache/` → **755**
5. Ensure `.env` is uploaded with your real credentials (not the example file)

### Step 2.4 — Configure PHP Version
1. In cPanel, go to **MultiPHP Manager** or **PHP Selector**
2. Set PHP version to **8.2** for your API directory
3. Enable PHP extensions: `pdo_mysql`, `mbstring`, `openssl`, `json`, `curl`, `fileinfo`

### Step 2.5 — Run Migrations via SSH (Recommended)
```bash
ssh your-cpanel-ssh-user@kurelly.com

cd /home/USERNAME/public_html/api-backend

php artisan migrate --seed
# This creates all tables AND the admin account:
# Email: satish.flex07@gmail.com
# Password: ChangeMe2024!  ← CHANGE THIS IMMEDIATELY

php artisan storage:link
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

**If no SSH access:** Use cPanel **Terminal** or run migrations via a temporary PHP file:
```php
<?php
// run_migrations.php (delete after running!)
chdir(dirname(__FILE__));
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->call('migrate', ['--seed' => true, '--force' => true]);
echo "Done!";
```

### Step 2.6 — API .htaccess (already included in `public/.htaccess`)
Confirm `/public/.htaccess` exists in your uploaded Laravel. It handles:
- Routing all requests to `index.php`
- Authorization header passthrough for JWT

### Step 2.7 — Test API Endpoints
Visit in browser or use Postman:
```
https://api.kurelly.com/api/mls/listings?city=Cumming
https://api.kurelly.com/api/testimonials
https://api.kurelly.com/api/settings/public
```
Expect JSON responses. If you get 500, check `storage/logs/laravel.log`.

---

## PART 3 — FRONTEND (REACT) DEPLOYMENT

### Step 3.1 — Configure Environment
```bash
cd frontend-react-app

# Copy and edit env
cp .env.example .env.local

# Set your API URL:
VITE_API_URL=https://api.kurelly.com/api
```

### Step 3.2 — Build Frontend
```bash
npm install
npm run build
# Output: frontend-react-app/dist/
```

### Step 3.3 — Upload Frontend to public_html
1. Upload ALL contents of `dist/` to your `public_html/` root
   - `index.html` → `public_html/index.html`
   - `assets/` → `public_html/assets/`
2. Do NOT overwrite any existing `.htaccess`

### Step 3.4 — SPA Routing .htaccess
Create or update `public_html/.htaccess`:
```apache
Options -MultiViews
RewriteEngine On

# API requests — proxy to api subdomain (handled by server)
# Static files — serve directly
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# React SPA — all other routes serve index.html
RewriteRule ^ /index.html [L]

# Security headers
<IfModule mod_headers.c>
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
    # Cache static assets
    <FilesMatch "\.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$">
        Header set Cache-Control "public, max-age=31536000, immutable"
    </FilesMatch>
</IfModule>
```

---

## PART 4 — POST-DEPLOYMENT SETUP

### Step 4.1 — Change Admin Password
1. Visit `https://kurelly.com/admin/login`
2. Login: `satish.flex07@gmail.com` / `ChangeMe2024!`
3. Immediately change password in Settings → Admin Profile

### Step 4.2 — Add Featured Listings
1. Go to **Admin → Featured Properties**
2. Search for listing keys in FMLS
3. Paste Bridge `ListingKey` values
4. These appear on the homepage carousel

### Step 4.3 — Add Testimonials
1. Go to **Admin → Testimonials**
2. Add real client reviews
3. Mark top 3 as "featured" for homepage

### Step 4.4 — Add Neighborhoods Content
1. Go to **Admin → Neighborhoods**
2. Add Cumming, Alpharetta, Roswell, Johns Creek, Milton
3. Upload hero images, add descriptions, price data

### Step 4.5 — Configure Site Settings
1. Go to **Admin → Settings**
2. Update agent phone number
3. Update Google Analytics ID
4. Update hero headline if desired

### Step 4.6 — Email Configuration
Update these in `.env` on the server:
```env
MAIL_MAILER=smtp
MAIL_HOST=mail.kurelly.com   # or smtp.gmail.com
MAIL_PORT=465                       # or 587
MAIL_USERNAME=noreply@kurelly.com
MAIL_PASSWORD=your_email_password
MAIL_ENCRYPTION=ssl                 # or tls
MAIL_FROM_ADDRESS=noreply@kurelly.com
MAIL_FROM_NAME="Satish Kurelly Real Estate"
AGENT_NOTIFICATION_EMAIL=satish.flex07@gmail.com
```

**Brevo option (SMTP):**
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USERNAME=your_brevo_login
MAIL_PASSWORD=your_brevo_smtp_key
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME="Satish Kurelly Real Estate"
AGENT_NOTIFICATION_EMAIL=satish.flex07@gmail.com
```

After updating:
```bash
php artisan config:clear
php artisan config:cache
```

---

## PART 5 — BRIDGE API TOKEN SETUP

### Important Security Notes:
- The Bridge API token is ONLY in the Laravel `.env` file
- It is NEVER exposed in the React frontend
- It is NEVER committed to git
- All Bridge API calls are proxied through Laravel

### Getting Your Bridge Token:
1. Log in to Bridge Interactive dashboard
2. Go to API Keys / Credentials
3. Generate or copy your FMLS dataset token
4. Add to `.env`: `BRIDGE_API_TOKEN=your_token_here`

### Testing Bridge Integration:
```bash
# On server via SSH
cd /home/USERNAME/public_html/api-backend
php artisan tinker
>>> app(\App\Services\BridgeMLSService::class)->searchListings(['city' => 'Cumming'], 1, 3)
```

---

## PART 6 — CACHING CONFIGURATION

On cPanel shared hosting, file-based caching is used (no Redis needed):

```env
CACHE_DRIVER=file
```

Cache lives in `storage/framework/cache/`.

**Cache TTLs (already configured in BridgeMLSService.php):**
- Active listings: 5 minutes
- Property detail: 10 minutes
- Sold listings: 30 minutes
- Open houses: 10 minutes
- Featured listings: 15 minutes

To clear all cache after updates:
```bash
php artisan cache:clear
```

---

## PART 7 — SSL / HTTPS

GoDaddy provides free SSL via Let's Encrypt or paid SSL.

1. In cPanel → **SSL/TLS** → Install SSL for `kurelly.com` and `api.kurelly.com`
2. Force HTTPS redirect in cPanel → **Domains** → Redirect HTTP to HTTPS
3. Add to `public/.htaccess` (Laravel):
```apache
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

---

## PART 8 — FMLS IDX COMPLIANCE CHECKLIST

Before going live, verify all compliance requirements:

- [ ] FMLS IDX logo displayed on all listing pages (auto-included in `FmlsFooter.tsx`)
- [ ] Required disclaimer text on all listing display pages (auto-included)
- [ ] Bridge Interactive technical entity disclosed in footer (auto-included)
- [ ] DMCA policy link in footer (auto-included — links to fmls.com/dmca-policy)
- [ ] Copyright year dynamically updated (auto-included)
- [ ] Listing courtesy attribution on all property cards (auto-included)
- [ ] "Information is deemed reliable but not guaranteed" on all pages
- [ ] Agent name and brokerage prominently displayed
- [ ] IDX data updated within FMLS Rule 13.4 requirements (12-hour max)

---

## PART 9 — TROUBLESHOOTING

### API returns 500 errors
```bash
tail -n 50 storage/logs/laravel.log
```

### Bridge API returns empty results
- Verify `BRIDGE_API_TOKEN` in `.env`
- Check token has FMLS dataset access
- Test: `curl -H "Authorization: Bearer YOUR_TOKEN" "https://api.bridgedataoutput.com/api/v2/OData/fmls/Property?$top=1"`

### Frontend shows "Network Error"
- Verify `VITE_API_URL` in frontend `.env`
- Check CORS: `FRONTEND_URL` in Laravel `.env` matches your domain exactly
- Check browser console for specific error

### Migrations fail
- Verify MySQL credentials in `.env`
- Check MySQL user has CREATE TABLE permission
- Run: `php artisan migrate:status`

### Storage images not serving
```bash
php artisan storage:link
```
This creates `public/storage → storage/app/public` symlink.

### JWT authentication fails
```bash
php artisan jwt:secret
php artisan config:cache
```

---

## MAINTENANCE

### Regular tasks:
- Monitor `storage/logs/laravel.log` weekly
- Clear cache monthly: `php artisan cache:clear`
- Update Bridge API token if it expires
- Backup MySQL database weekly via cPanel

### Software updates:
```bash
composer update
npm update
npm run build
# Re-upload dist/ to public_html
```

---

## SUPPORT

For Bridge API support: support@bridgeinteractive.com
For FMLS IDX questions: idx@fmls.com
For GoDaddy hosting: GoDaddy support chat

---

*Deployed and built for Satish Kurelly, Georgia Licensed Realtor, Virtual Properties Realty.*
*© 2024 Satish Kurelly Real Estate. All rights reserved.*
