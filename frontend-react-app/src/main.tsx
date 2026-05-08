// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { initAnalytics } from '@/utils/analytics';

// ─── Initialize mock API BEFORE anything renders ──────────────────────────────
// When VITE_USE_MOCK_API=true, all service calls are intercepted locally.
// Remove this import (or set the flag to false) to connect to the real backend.
import { initMockApi } from './services/mockApiAdapter';
initMockApi();
initAnalytics();
// ─────────────────────────────────────────────────────────────────────────────

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
