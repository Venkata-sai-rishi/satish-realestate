# Satish Kurelly Georgia Real Estate — Enterprise Architecture Blueprint

## Project Overview
Full-stack production real estate MLS application for Satish Kurelly, Georgia Licensed Realtor, Virtual Properties Realty. Integrates live FMLS data via Bridge Data Output API.

---

## Hosting Environment
- **Platform**: GoDaddy cPanel Shared Hosting
- **Database**: MySQL 8.0
- **PHP**: 8.2 (Laravel 11)
- **Frontend**: Static React/Vite build deployed to public_html
- **Backend**: Laravel API in subdirectory `/api` or subdomain `api.domain.com`
- **Routing**: `.htaccess` for SPA routing and API routing

---

## Architecture Diagram

```
Browser / Mobile
       │
       ▼
React + Vite (Static Build — public_html/)
       │
       │ Axios HTTP REST calls
       ▼
Laravel 11 API (api.kurelly.com / public_html/api/)
       │
       ├── MySQL Database (cPanel MySQL)
       │     ├── admins
       │     ├── contact_leads
       │     ├── valuation_requests
       │     ├── appointment_bookings
       │     ├── saved_properties
       │     ├── featured_properties
       │     ├── testimonials
       │     ├── neighborhood_guides
       │     ├── school_guides
       │     ├── builder_communities
       │     ├── blog_posts
       │     ├── market_reports
       │     └── site_settings
       │
       └── Bridge MLS API (Secure Proxy)
             └── https://api.bridgedataoutput.com/api/v2/OData/fmls
```

---

## Frontend Stack
| Technology | Purpose |
|---|---|
| React 18 + Vite + TypeScript | Core framework |
| Tailwind CSS | Styling |
| React Router v6 | Client-side routing |
| Axios | HTTP client |
| Framer Motion | Animations |
| Leaflet + React-Leaflet | Property maps |
| React Hook Form + Zod | Forms & validation |
| Recharts | Market stats charts |
| React Hot Toast | Notifications |
| Zustand | Global state |

## Backend Stack
| Technology | Purpose |
|---|---|
| Laravel 11 | API framework |
| MySQL 8 | Database |
| Eloquent ORM | Database queries |
| Laravel Sanctum/JWT | Admin authentication |
| Laravel Cache | MLS response caching |
| GuzzleHTTP | Bridge API proxy calls |
| Laravel Intervention Image | Image upload/resize |

---

## Security Architecture
- Bridge API token stored ONLY in `.env` (never in frontend)
- All MLS calls proxied through Laravel backend
- CORS configured to allow only the frontend domain
- Admin routes protected by JWT middleware
- Rate limiting on public API endpoints
- Input validation on all form endpoints
- SQL injection prevention via Eloquent ORM

---

## Caching Strategy
| Data | Cache Duration |
|---|---|
| Listing search results | 5 minutes |
| Property detail | 10 minutes |
| Sold listings | 30 minutes |
| Open houses | 10 minutes |
| Featured listings | 15 minutes |

---

## FMLS IDX Compliance
- FMLS IDX logo displayed on all listing pages
- Required disclosure text on all listing display pages
- Bridge Interactive / technical entity disclosure in footer
- DMCA policy link included
- Copyright year dynamically updated
- Listing courtesy attribution on all property cards

---

## GoDaddy cPanel Deployment Plan
1. Build React app: `npm run build` → upload `dist/` to `public_html/`
2. Upload Laravel to `public_html/api/` (or subdomain)
3. Configure `.htaccess` for SPA routing and API routing
4. Create MySQL database via cPanel
5. Run `php artisan migrate --seed`
6. Set `.env` with DB credentials and BRIDGE_API_TOKEN
7. Configure PHP 8.2 in cPanel
