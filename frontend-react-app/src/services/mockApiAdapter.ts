// src/services/mockApiAdapter.ts
// ─────────────────────────────────────────────────────────────────────────────
// Drop-in mock API layer for demo / staging builds.
// Activated by VITE_USE_MOCK_API=true in your .env file.
//
// This file installs axios request/response interceptors on apiClient so that
// every service call (mlsService, contentService, leadService) is handled
// locally with realistic test data — no backend required.
//
// Usage:
//   1. Set VITE_USE_MOCK_API=true in .env.local
//   2. Import initMockApi() once in src/main.tsx, before any service calls.
// ─────────────────────────────────────────────────────────────────────────────

import { AxiosRequestConfig } from 'axios';
import apiClient from './api';
import toast from 'react-hot-toast';
import {
  MOCK_LISTINGS,
  MOCK_SOLD,
  MOCK_OPEN_HOUSES,
  MOCK_NEIGHBORHOODS,
  MOCK_SCHOOLS,
  MOCK_COMMUNITIES,
  MOCK_BLOG_POSTS,
  MOCK_MARKET_REPORTS,
  MOCK_TESTIMONIALS,
  MOCK_SITE_SETTINGS,
  COMPLIANCE,
  getMockMarketStats,
  paginate,
  filterListings,
} from './mockData';

// ─── In-memory saved favorites (mock API only) ────────────────────────────────
const mockSavedDb: Array<Record<string, unknown>> = [];

// ─── Simulated network delay (ms) ─────────────────────────────────────────────
const DELAY_MIN = 200;
const DELAY_MAX = 600;
const delay = () =>
  new Promise(r => setTimeout(r, DELAY_MIN + Math.random() * (DELAY_MAX - DELAY_MIN)));

// ─── Route handler map ────────────────────────────────────────────────────────
type MockHandler = (params: Record<string, string>, body?: unknown) => unknown;

function makeHandlers(): Record<string, MockHandler> {
  return {
    // ── MLS ──────────────────────────────────────────────────────────────────
    'GET /mls/listings': (params) => {
      const filtered = filterListings(MOCK_LISTINGS, params as never);
      const paged    = paginate(filtered, Number(params.page || 1), Number(params.perPage || 20));
      return { ...paged, compliance: COMPLIANCE };
    },
    'GET /mls/listings/:id': (params) => {
      const listing = MOCK_LISTINGS.find(l => l.listingKey === params._id)
        ?? MOCK_LISTINGS[0];
      return { data: listing, compliance: COMPLIANCE };
    },
    'GET /mls/sold': (params) => {
      const filtered = filterListings(MOCK_SOLD, params as never);
      const paged    = paginate(filtered, Number(params.page || 1), Number(params.perPage || 20));
      return { ...paged, compliance: COMPLIANCE };
    },
    'GET /mls/openhouses': (params) => {
      let items = [...MOCK_OPEN_HOUSES];
      if (params.city) items = items.filter(o => o.city?.toLowerCase().includes(params.city.toLowerCase()));
      const paged = paginate(items, Number(params.page || 1), Number(params.perPage || 20));
      return { data: paged.data, total: paged.total, compliance: COMPLIANCE };
    },
    'GET /mls/newconstruction': (params) => {
      const filtered = filterListings(MOCK_LISTINGS.filter(l => l.yearBuilt && l.yearBuilt >= 2021), params as never);
      const paged    = paginate(filtered, Number(params.page || 1), Number(params.perPage || 20));
      return { ...paged, compliance: COMPLIANCE };
    },
    'GET /mls/map-search': () => ({
      data: MOCK_LISTINGS,
      total: MOCK_LISTINGS.length,
      compliance: COMPLIANCE,
    }),
    'GET /mls/featured': () => ({
      data: MOCK_LISTINGS.slice(0, 6),
      compliance: COMPLIANCE,
    }),
    'GET /mls/stats': (params) => getMockMarketStats(params.city),

    // ── Content ───────────────────────────────────────────────────────────────
    'GET /neighborhoods': () => ({ data: MOCK_NEIGHBORHOODS }),
    'GET /neighborhoods/:id': (params) => ({
      data: MOCK_NEIGHBORHOODS.find(n => n.slug === params._id) ?? MOCK_NEIGHBORHOODS[0],
    }),
    'GET /schools': (params) => {
      let items = [...MOCK_SCHOOLS];
      if (params.type) items = items.filter(s => s.schoolType === params.type);
      return { data: items };
    },
    'GET /communities': (params) => {
      let items = [...MOCK_COMMUNITIES];
      if (params.city) items = items.filter(c => c.city === params.city);
      return { data: items };
    },
    'GET /blog': (params) => {
      let items = [...MOCK_BLOG_POSTS];
      if (params.category) items = items.filter(b => b.category === params.category);
      const paged = paginate(items, Number(params.page || 1), 10);
      return { data: paged.data, total: paged.total };
    },
    'GET /blog/:id': (params) => ({
      data: MOCK_BLOG_POSTS.find(b => b.slug === params._id) ?? MOCK_BLOG_POSTS[0],
    }),
    'GET /market-reports': () => ({ data: MOCK_MARKET_REPORTS }),
    'GET /market-reports/latest': () => ({ data: MOCK_MARKET_REPORTS[0] }),
    'GET /testimonials': () => ({ data: MOCK_TESTIMONIALS }),
    'GET /settings/public': () => MOCK_SITE_SETTINGS,

    'GET /saved': () => ({ data: mockSavedDb.map((r) => ({ ...r })) }),

    'POST /saved': (_p, body) => {
      const b = (body ?? {}) as Record<string, unknown>;
      const key = String(b.listingKey ?? '');
      if (!key) return { success: false };
      const row = {
        listing_key: key,
        listing_id: b.listingId ?? null,
        address: b.address ?? null,
        city: b.city ?? null,
        price: b.price ?? null,
        bedrooms: b.bedrooms ?? null,
        bathrooms: b.bathrooms ?? null,
        sqft: b.sqft ?? null,
        primary_image_url: b.primaryImageUrl ?? null,
        updated_at: new Date().toISOString(),
      };
      const idx = mockSavedDb.findIndex((r) => r.listing_key === key);
      if (idx >= 0) mockSavedDb[idx] = row;
      else mockSavedDb.push(row);
      return { success: true, data: row };
    },

    'DELETE /saved/:id': (params) => {
      const key = params._id ?? '';
      const idx = mockSavedDb.findIndex((r) => r.listing_key === key);
      if (idx >= 0) mockSavedDb.splice(idx, 1);
      return { success: true };
    },

    // ── Leads / Forms (always succeed silently) ───────────────────────────────
    'POST /leads/contact':              () => ({ success: true, message: 'Message received.' }),
    'POST /leads/schedule-showing':     () => ({ success: true, message: 'Showing request received.' }),
    'POST /leads/ask-question':         () => ({ success: true, message: 'Question received.' }),
    'POST /leads/mortgage-consultation':() => ({ success: true, message: 'Consultation request received.' }),
    'POST /valuation':                  () => ({ success: true, message: 'Valuation request received.' }),
    'POST /appointments':               () => ({ success: true, message: 'Appointment booked.' }),

    // ── Admin auth (demo credentials: admin@demo.com / demo1234) ─────────────
    'POST /admin/auth/login': (_p, body) => {
      const { email, password } = (body as { email: string; password: string }) ?? {};
      if (email === 'admin@demo.com' && password === 'demo1234') {
        return {
          token: 'demo-admin-token-abc123',
          admin: { id: 1, name: 'Satish Kurelly', email: 'admin@demo.com', role: 'admin' },
        };
      }
      throw { response: { status: 401, data: { message: 'Invalid credentials' } } };
    },
    'POST /admin/auth/logout':  () => ({ success: true }),
    'GET  /admin/auth/me':      () => ({
      admin: { id: 1, name: 'Satish Kurelly', email: 'admin@demo.com', role: 'admin' },
    }),
  };
}

// ─── URL matcher ──────────────────────────────────────────────────────────────
function matchRoute(
  method: string,
  url: string,
  handlers: Record<string, MockHandler>
): { handler: MockHandler; dynamicParam?: string } | null {
  const cleanUrl = url.split('?')[0];
  for (const key of Object.keys(handlers)) {
    const [hMethod, hPath] = key.split(' ');
    if (hMethod !== method.toUpperCase()) continue;
    const hParts = hPath.split('/').filter(Boolean);
    const uParts = cleanUrl.split('/').filter(Boolean);
    if (hParts.length !== uParts.length) continue;
    let match = true;
    let dynParam: string | undefined;
    for (let i = 0; i < hParts.length; i++) {
      if (hParts[i].startsWith(':')) { dynParam = uParts[i]; }
      else if (hParts[i] !== uParts[i]) { match = false; break; }
    }
    if (match) return { handler: handlers[key], dynamicParam: dynParam };
  }
  return null;
}

// ─── Parse query params from axios config ─────────────────────────────────────
function extractParams(config: AxiosRequestConfig): Record<string, string> {
  const params: Record<string, string> = {};
  if (config.params) {
    for (const [k, v] of Object.entries(config.params)) {
      if (v !== undefined && v !== null && v !== '') params[k] = String(v);
    }
  }
  return params;
}

// ─── Main installer ───────────────────────────────────────────────────────────
export function initMockApi() {
  if (import.meta.env.VITE_USE_MOCK_API !== 'true') return;

  const handlers = makeHandlers();

  // Show a banner so devs know mock mode is on
  console.info(
    '%c[MOCK API] Demo mode active — all data is synthetic. Set VITE_USE_MOCK_API=false to use the real backend.',
    'color: #b5451b; font-weight: bold;'
  );

  // Intercept every outgoing axios request
  apiClient.interceptors.request.use(async (config) => {
    const url    = config.url ?? '';
    const method = config.method?.toUpperCase() ?? 'GET';
    const result = matchRoute(method, url, handlers);

    if (result) {
      await delay();
      const params  = extractParams(config);
      if (result.dynamicParam) params._id = result.dynamicParam;
      let body: unknown;
      if (config.data) {
        if (typeof config.data === 'string') {
          try {
            body = JSON.parse(config.data);
          } catch {
            body = undefined;
          }
        } else {
          body = config.data;
        }
      }

      let responseData: unknown;
      try {
        responseData = result.handler(params, body);
      } catch (err: unknown) {
        // Let error responses pass through so callers can handle them
        const axiosErr = err as { response?: unknown };
        return Promise.reject(axiosErr);
      }

      // Cancel the real request and return mock data
      // We do this by setting a custom adapter
      config.adapter = () =>
        Promise.resolve({
          data:       responseData,
          status:     200,
          statusText: 'OK',
          headers:    {},
          config,
        });
    } else {
      console.warn(`[MOCK API] No handler for ${method} ${url} — request will proceed to real API.`);
    }

    return config;
  });

  // Convenience: show a toast when lead forms succeed
  apiClient.interceptors.response.use((response) => {
    const url = response.config.url ?? '';
    if (
      response.config.method === 'post' &&
      (url.includes('/leads') || url.includes('/valuation') || url.includes('/appointments'))
    ) {
      toast.success('✓ Demo: Form submitted successfully!', { id: 'mock-form' });
    }
    return response;
  });
}
