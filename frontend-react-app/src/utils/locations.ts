/** Metro Atlanta search suggestions — city names and common ZIPs */

export interface LocationSuggestion {
  label: string;
  /** If 5 digits, treated as ZIP; otherwise city name for MLS filters */
  value: string;
  kind: 'city' | 'zip';
}

export const LOCATION_SUGGESTIONS: LocationSuggestion[] = [
  { label: 'Cumming, GA', value: 'Cumming', kind: 'city' },
  { label: 'Alpharetta, GA', value: 'Alpharetta', kind: 'city' },
  { label: 'Roswell, GA', value: 'Roswell', kind: 'city' },
  { label: 'Johns Creek, GA', value: 'Johns Creek', kind: 'city' },
  { label: 'Milton, GA', value: 'Milton', kind: 'city' },
  { label: 'Canton, GA', value: 'Canton', kind: 'city' },
  { label: 'Woodstock, GA', value: 'Woodstock', kind: 'city' },
  { label: 'Suwanee, GA', value: 'Suwanee', kind: 'city' },
  { label: 'Duluth, GA', value: 'Duluth', kind: 'city' },
  { label: 'Gainesville, GA', value: 'Gainesville', kind: 'city' },
  { label: 'ZIP 30041 — Cumming', value: '30041', kind: 'zip' },
  { label: 'ZIP 30040 — Cumming', value: '30040', kind: 'zip' },
  { label: 'ZIP 30005 — Alpharetta', value: '30005', kind: 'zip' },
  { label: 'ZIP 30022 — Alpharetta', value: '30022', kind: 'zip' },
  { label: 'ZIP 30075 — Roswell', value: '30075', kind: 'zip' },
  { label: 'ZIP 30097 — Duluth / Johns Creek', value: '30097', kind: 'zip' },
];

export function filterLocationSuggestions(query: string, limit = 8): LocationSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return LOCATION_SUGGESTIONS.slice(0, limit);
  return LOCATION_SUGGESTIONS.filter(
    (s) => s.label.toLowerCase().includes(q) || s.value.toLowerCase().includes(q)
  ).slice(0, limit);
}
