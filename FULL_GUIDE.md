# Satish Real Estate Platform — Full Guide

This repository is a **React (Vite) frontend** plus a **Laravel API backend** for MLS-backed listings, lead capture, and an admin area. Use this document for local development, environment configuration, production deployment, SEO, analytics, and operations.

---

## 1. Repository layout

| Path | Role |
|------|------|
| `frontend-react-app/` | Public website and admin UI (React 18, TypeScript, Tailwind, React Router) |
| `backend-laravel-api/` | REST API: MLS proxy, leads, CMS-style content, admin JWT auth |

The frontend calls the API with Axios (`src/services/api.ts`). Paths are relative to `/api` in development (Vite proxy) or absolute in production (`VITE_API_URL`).

---

## 2. Prerequisites

- **Node.js** 18+ and npm (for the frontend)
- **PHP** 8.2+ and **Composer** (for a full Laravel backend install)
- **MySQL** (or MariaDB) for leads, admin users, featured listings, CMS tables
- **Bridge MLS** server token (FMLS dataset via Bridge Data Output) — server-side only

---

## 3. Frontend setup

### 3.1 Install and run (development)

```powershell
cd frontend-react-app
copy .env.example .env.local
npm install
npm run dev
```

The dev server defaults to **http://localhost:5173**. Vite proxies **`/api`** to **http://localhost:8000** (see `vite.config.ts`). For that to work, either:

- Run the Laravel API on port **8000** (`php artisan serve`), or  
- Change the `server.proxy['/api'].target` in `vite.config.ts` to your API URL.

### 3.2 Environment variables (frontend)

Copy `.env.example` to `.env.local` and adjust:

| Variable | Purpose |
|----------|---------|
| `VITE_API_URL` | Production: full API base, e.g. `https://api.example.com/api`. Dev: often leave unset so Axios uses `/api` and the Vite proxy. |
| `VITE_GA_ID` | Optional. Google Analytics 4 Measurement ID (e.g. `G-XXXXXXXXXX`). |
| `VITE_GA_MEASUREMENT_ID` | Optional alias supported in code; either this or `VITE_GA_ID` works. |
| `VITE_USE_MOCK_API` | Set to `true` to use the mock interceptor (no backend). Remove or `false` for real API. |

**Mock mode:** When `VITE_USE_MOCK_API=true`, `main.tsx` initializes `initMockApi()` so listings and forms are simulated locally.

### 3.3 Production build

```powershell
cd frontend-react-app
npm run build
```

Output is **`dist/`**. Serve it with any static host (nginx, Apache, Netlify, S3+CloudFront, etc.). Configure the host so:

- **SPA fallback:** all non-file routes serve `index.html` (React Router).
- **`VITE_API_URL`** at build time must point to your real API (e.g. `https://api.yourdomain.com/api`).

### 3.4 Static SEO files

- `public/robots.txt` — update the domain and optional sitemap URL.
- `public/sitemap.xml` — starter static URLs; replace `https://kurelly.com` with your domain.

For a **dynamic** sitemap (core pages + featured listing URLs), use the backend route documented in section 5.

---

## 4. Backend setup (Laravel API)

### 4.1 Environment

Copy `backend-laravel-api/.env.example` to `.env` and set:

| Variable | Purpose |
|----------|---------|
| `APP_ENV` | `production` in production |
| `APP_DEBUG` | **`false`** in production (never expose errors publicly) |
| `APP_KEY` | `php artisan key:generate` |
| `APP_URL` | Public URL of the API (e.g. `https://api.example.com`) |
| `DB_*` | MySQL connection |
| `BRIDGE_SERVER_TOKEN` | Bridge API bearer token (required for live MLS) |
| `FRONTEND_URL` | Public site origin (CORS + sitemap `<loc>` URLs), e.g. `https://www.example.com` |
| `MAIL_*` | SMTP for transactional mail (GoDaddy mail, Zoho, Google Workspace, Brevo, etc.) |
| `AGENT_NOTIFICATION_EMAIL` | Where new lead emails go |
| `JWT_SECRET` | For admin API tokens if using JWT package as configured |

Ensure `config/services.php` (or equivalent) maps `BRIDGE_SERVER_TOKEN` / Bridge base URL to the MLS service.

### 4.2 Database

Run migrations and seeders on a **full** Laravel project:

```bash
php artisan migrate
php artisan db:seed
```

Tables include contact leads, valuations, appointments, featured properties, admins, and CMS entities (see `database/migrations/`).

### 4.3 CORS

Set `FRONTEND_URL` in `.env` and align `config/cors.php` so browser requests from the React origin are allowed with credentials if you use cookies for saved properties.

### 4.4 Rate limiting (summary)

The API uses Laravel `throttle` middleware on routes such as:

- MLS listing endpoints
- Lead submission endpoints
- Public content reads
- Admin login
- SEO sitemap

Tune limits in `routes/api.php` if you need different quotas.

### 4.5 Lead email

Leads are stored in the database and can notify the agent via `NewLeadNotification` when `AGENT_NOTIFICATION_EMAIL` and `MAIL_*` are valid. For heavy traffic, switch `QUEUE_CONNECTION` to `database` or `redis` and run a queue worker.

Brevo SMTP example (`.env`):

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

### 4.6 Spam protection

Public lead endpoints honor a honeypot field **`fax`**: it must remain empty. The frontend sends it from hidden inputs on contact, listing question, showing, and valuation forms.

---

## 5. API overview (high level)

Base path is typically **`/api`** (e.g. `GET https://api.example.com/api/mls/listings`).

Notable groups:

- **`/api/mls/*`** — Listings search (filters: city, zip, price, beds, baths, type, sort, pagination), detail, map search, sold, open houses, featured, stats. Responses include FMLS compliance metadata.
- **`/api/leads/*`** — Contact, schedule showing, ask question, mortgage consultation.
- **`/api/valuation`**, **`/api/appointments`** — Valuation and appointment requests.
- **`/api/saved/*`** — Saved properties (session/credential-dependent).
- **`/api/admin/*`** — JWT-protected admin (leads, content, settings, etc.).
- **`/api/seo/sitemap.xml`** — XML sitemap (cached); uses `FRONTEND_URL` and featured listing keys.

Refer to `backend-laravel-api/routes/api.php` for the canonical list.

---

## 6. Admin

- **Login:** `/admin/login` (frontend route).
- **Dashboard and modules:** under `/admin` (leads, valuations, featured listings, etc.).
- Admin Axios calls use `localStorage` key **`admin_token`** and attach `Authorization: Bearer` for URLs starting with `/admin`.

---

## 7. SEO and analytics

### 7.1 Per-listing page (frontend)

Listing detail sets:

- `<title>` and meta description  
- `link rel="canonical"`  
- Open Graph and Twitter card tags  
- JSON-LD (`RealEstateListing` schema)

### 7.2 Google Analytics (frontend)

Set `VITE_GA_ID` or `VITE_GA_MEASUREMENT_ID`. The app loads gtag in `main.tsx` via `initAnalytics()`.

Custom events (examples):

- `view_listing`
- `search_listings`
- `share_listing`
- `generate_lead`

### 7.3 Sitemaps

1. **Static:** ship `public/sitemap.xml` with the SPA and point `robots.txt` to it.  
2. **Dynamic:** point `robots.txt` at `https://<api-host>/api/seo/sitemap.xml` for URLs that include featured listings from the database.

Keep **one** canonical sitemap strategy to avoid duplicate submissions in Search Console.

---

## 8. Security checklist (production)

- [ ] `APP_DEBUG=false` on Laravel  
- [ ] HTTPS everywhere (TLS certificate on reverse proxy or host)  
- [ ] `BRIDGE_SERVER_TOKEN` only on server; never in frontend bundles  
- [ ] Strong `APP_KEY`, database passwords, JWT secret  
- [ ] CORS restricted to real frontend origin(s)  
- [ ] Rate limits appropriate for your traffic  
- [ ] SMTP credentials in env vars, not in git  
- [ ] Regular dependency updates (`npm audit`, `composer audit`)

---

## 9. Performance notes

- MLS listing/detail responses are **cached** in `BridgeMLSService` (Laravel `Cache` store).  
- Frontend uses **route-level code splitting** (lazy routes) and **lazy images** on listing cards and galleries where appropriate.  
- Listings search uses **server-side pagination** (`page`, `perPage`).

---

## 10. Deployment architecture (typical)

1. **Frontend:** Build `npm run build`; deploy `dist/` behind HTTPS with SPA fallback.  
2. **Backend:** PHP-FPM (or Apache mod_php) + nginx/Apache; document root pointing at Laravel `public/`.  
3. **DNS:**  
   - `www` or apex → static / CDN (frontend)  
   - `api` → Laravel host  
4. **Database:** MySQL on same VPS or managed service; enable **automated backups**.  
5. **Process manager:** On a VPS, use **supervisor** or **systemd** for `php-fpm`, queue workers, and optionally scheduler (`php artisan schedule:work`).

---

## 10A. GoDaddy Deluxe cPanel deployment (recommended for this project)

Use this if you are hosting on a **GoDaddy Deluxe Linux plan with cPanel**.

### Preferred layout

- **Frontend (React build):** `public_html/` (main domain)
- **Backend (Laravel):** `public_html/api-backend/`
- **API document root:** `public_html/api-backend/public`
- **API URL:** `https://api.<your-domain>/api`
- **Frontend URL:** `https://<your-domain>`

### cPanel setup flow

1. **Create database/user** in cPanel MySQL Databases and grant all privileges.
2. **Import schema** from `DATABASE_SCHEMA.sql` via phpMyAdmin (if you are using SQL-first setup).
3. **Create API subdomain** (for example `api.example.com`) and point it to `public_html/api-backend/public`.
4. **Upload Laravel backend** to `public_html/api-backend/` and keep `public/` as the web root for that subdomain.
5. **Set backend `.env` values** (`APP_URL`, `FRONTEND_URL`, `DB_*`, `BRIDGE_SERVER_TOKEN`, `MAIL_*`, `AGENT_NOTIFICATION_EMAIL`).
6. **Run Laravel commands** from cPanel Terminal or SSH:
   - `php artisan key:generate`
   - `php artisan jwt:secret`
   - `php artisan migrate --seed`
   - `php artisan storage:link`
7. **Build frontend locally** (`npm run build`) and upload `frontend-react-app/dist/*` into `public_html/`.
8. **Configure SPA fallback** in `public_html/.htaccess` so deep links route to `index.html`.

### GoDaddy cPanel notes

- Set PHP version to **8.2+** for the API path in MultiPHP Manager.
- Ensure extensions are enabled: `pdo_mysql`, `mbstring`, `openssl`, `curl`, `json`, `fileinfo`.
- Keep `APP_DEBUG=false` in production.
- If `composer` is not globally available in terminal sessions, use:
  - `php ../composer.phar install` (or the full path to `composer.phar`).

For full click-by-click deployment steps, keep `DEPLOYMENT_GUIDE.md` as the operational runbook.

---

## 11. Logging and monitoring

- Laravel: use `LOG_LEVEL` and prefer **`LOG_CHANNEL=daily`** in production for rotation (when available in your full install).  
- Watch web server and PHP error logs for 5xx and slow requests.  
- Optional: error tracking (Sentry, etc.), uptime checks, and log shipping to a central tool.

---

## 12. Troubleshooting

| Symptom | Things to check |
|---------|-------------------|
| Frontend 404 on refresh | SPA fallback not configured; server must serve `index.html` for deep links. |
| CORS errors | `FRONTEND_URL` / `config/cors.php` vs actual browser origin. |
| MLS empty or errors | `BRIDGE_SERVER_TOKEN`, Bridge base URL, dataset; API logs. |
| No lead emails | `MAIL_*`, `AGENT_NOTIFICATION_EMAIL`, spam folder, SMTP TLS/port. |
| 429 Too many requests | Throttle limits; client retry after delay. |
| Admin logout loop | JWT expiry, clock skew, `admin_token` cleared on 401. |

---

## 13. Useful commands (reference)

**Frontend**

```powershell
npm run dev
npm run build
npm run preview
npm run lint
```

**Backend** (full Laravel tree)

```bash
composer install
php artisan key:generate
php artisan migrate
php artisan serve --host=0.0.0.0 --port=8000
```

---

This guide reflects the intended production posture for the platform: secure API, indexed listing pages, lead capture with email, and operational hygiene (TLS, logging, backups). Adjust domains, env names, and infrastructure to match your hosting provider.
