const GA_KEY = (import.meta.env.VITE_GA_MEASUREMENT_ID || import.meta.env.VITE_GA_ID) as
  | string
  | undefined;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function initAnalytics(): void {
  if (!GA_KEY || typeof document === 'undefined') return;

  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_KEY)}`;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer!.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_KEY, { send_page_view: true });
}

export function trackEvent(name: string, params?: Record<string, string | number | boolean>): void {
  if (!GA_KEY || typeof window.gtag !== 'function') return;
  window.gtag('event', name, params ?? {});
}
