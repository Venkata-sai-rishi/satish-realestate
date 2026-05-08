// src/utils/index.ts — shared utility functions

export function formatPrice(price: number | null | undefined): string {
  if (!price) return 'Contact';
  if (price >= 1_000_000) return `$${(price / 1_000_000).toFixed(2)}M`;
  if (price >= 1_000)     return `$${Math.round(price / 1_000)}K`;
  return `$${price.toLocaleString()}`;
}

export function formatPriceFull(price: number | null | undefined): string {
  if (!price) return 'Contact for Price';
  return '$' + price.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function formatSqft(sqft: number | null | undefined): string {
  if (!sqft) return '—';
  return sqft.toLocaleString() + ' sqft';
}

export function formatDate(dateStr: string | null | undefined, style: 'short' | 'long' = 'short'): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '—';
    if (style === 'long') {
      return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '—';
  }
}

export function formatDom(days: number | null | undefined): string {
  if (days === null || days === undefined) return '—';
  return `${days} day${days !== 1 ? 's' : ''}`;
}

export function formatBeds(beds: number | null | undefined): string {
  if (!beds) return '—';
  return `${beds} bd`;
}

export function formatBaths(baths: number | null | undefined): string {
  if (!baths) return '—';
  return `${baths} ba`;
}

export function formatAcres(acres: number | null | undefined): string {
  if (!acres) return '—';
  return `${acres.toFixed(2)} ac`;
}

export function priceDiffLabel(listPrice: number | null, closePrice: number | null): { label: string; type: 'over' | 'under' | 'exact' } | null {
  if (!listPrice || !closePrice) return null;
  const diff = closePrice - listPrice;
  const pct  = ((Math.abs(diff) / listPrice) * 100).toFixed(1);
  if (Math.abs(diff) < 500) return { label: 'At List', type: 'exact' };
  if (diff > 0) return { label: `↑${pct}% Over`, type: 'over' };
  return { label: `↓${pct}% Under`, type: 'under' };
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function classNames(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function truncate(text: string, maxLength = 120): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

export function getPropertyEmoji(type: string): string {
  const t = type.toLowerCase();
  if (t.includes('condo'))   return '🏙️';
  if (t.includes('townhouse') || t.includes('townhome')) return '🏘️';
  if (t.includes('land') || t.includes('lot')) return '🌿';
  if (t.includes('multi'))   return '🏢';
  if (t.includes('commercial')) return '🏢';
  return '🏠';
}

/** Human-readable amenity labels from normalized MLS fields (no extra OData selects). */
export function buildListingAmenityLabels(listing: {
  propertyType: string;
  subType: string;
  hasPool: boolean;
  garage: number | null;
  lotAcres: number | null;
  lotSqft?: number | null;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  yearBuilt: number | null;
}): string[] {
  const out: string[] = [];
  if (listing.subType) out.push(listing.subType);
  else if (listing.propertyType) out.push(listing.propertyType);
  if (listing.beds != null) out.push(`${listing.beds} bedroom${listing.beds !== 1 ? 's' : ''}`);
  if (listing.baths != null) out.push(`${listing.baths} bathroom${listing.baths !== 1 ? 's' : ''}`);
  if (listing.sqft) out.push(`${listing.sqft.toLocaleString()} sq ft`);
  if (listing.yearBuilt) out.push(`Built ${listing.yearBuilt}`);
  if (listing.garage != null && listing.garage > 0) {
    out.push(`${listing.garage}-car garage`);
  }
  if (listing.hasPool) out.push('Private pool');
  if (listing.lotAcres != null && Number(listing.lotAcres) > 0) {
    out.push(`${Number(listing.lotAcres).toFixed(2)} acre lot`);
  } else if (listing.lotSqft != null && listing.lotSqft > 0) {
    out.push(`${listing.lotSqft.toLocaleString()} sq ft lot`);
  }
  return out;
}

export function buildImageUrl(path: string | null | undefined, fallback = ''): string {
  if (!path) return fallback;
  if (path.startsWith('http')) return path;
  const base = import.meta.env.VITE_API_URL || '';
  return `${base}/storage/${path}`;
}

// Mortgage calculator
export function calcMortgage(
  price: number,
  downPct: number,
  rate: number,
  years: number,
  taxRate = 1.2,
  insuranceRate = 0.5
) {
  const principal    = price * (1 - downPct / 100);
  const monthlyRate  = rate / 100 / 12;
  const months       = years * 12;
  const payment      = monthlyRate === 0
    ? principal / months
    : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1);

  const monthlyTax       = (price * taxRate / 100) / 12;
  const monthlyInsurance = (price * insuranceRate / 100) / 12;
  const pmi              = downPct < 20 ? (principal * 0.008) / 12 : 0;

  return {
    monthlyPayment:   Math.round(payment + monthlyTax + monthlyInsurance + pmi),
    principal:        Math.round(principal),
    totalInterest:    Math.round(payment * months - principal),
    totalPayment:     Math.round(payment * months),
    monthly: {
      piPayment:  Math.round(payment),
      tax:        Math.round(monthlyTax),
      insurance:  Math.round(monthlyInsurance),
      pmi:        Math.round(pmi),
    },
  };
}

// Closing cost estimator
export function calcClosingCosts(price: number, isRefinance = false) {
  const loanAmt = price * 0.8; // assume 20% down
  const items = [
    { label: 'Origination Fee',       amount: Math.round(loanAmt * 0.01) },
    { label: 'Appraisal',             amount: 600 },
    { label: 'Credit Report',         amount: 50 },
    { label: 'Title Search & Insurance', amount: Math.round(price * 0.005) },
    { label: 'Attorney Fees',         amount: 800 },
    { label: 'Recording Fees',        amount: 150 },
    { label: 'Transfer Tax',          amount: Math.round(price * 0.001) },
    { label: 'Prepaid Interest (15d)',amount: Math.round(loanAmt * 0.065 / 365 * 15) },
    { label: 'Homeowners Insurance',  amount: Math.round(price * 0.005 / 12 * 2) },
    { label: 'Property Tax Escrow',   amount: Math.round(price * 0.012 / 12 * 3) },
  ];
  const total = items.reduce((s, i) => s + i.amount, 0);
  return { items, total };
}
