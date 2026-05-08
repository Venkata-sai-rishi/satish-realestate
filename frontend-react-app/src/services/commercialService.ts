export type CommercialListing = {
  id: string;
  address: string;
  city: string;
  state?: string;
  zip?: string;
  price?: number;
  sqft?: number;
  lotSize?: number;
  yearBuilt?: number;
  propertyType?: string;
  listingType: 'sale' | 'lease';
  latitude?: number;
  longitude?: number;
  daysOnMarket?: number;
  imageUrl?: string;
};

export type CommercialSearchFilters = {
  city: string;
  listingType: 'all' | 'sale' | 'lease';
  propertyType: string;
  minPrice: string;
  maxPrice: string;
  keyword: string;
};

type RentCastListing = Record<string, unknown>;

const RENTCAST_BASE = 'https://api.rentcast.io/v1';
const RENTCAST_API_KEY = import.meta.env.VITE_RENTCAST_API_KEY as string | undefined;

const FALLBACK_COMMERCIAL: CommercialListing[] = [
  {
    id: 'comm-1',
    address: '1850 Market Place Blvd',
    city: 'Cumming',
    state: 'GA',
    zip: '30041',
    price: 1250000,
    sqft: 9200,
    yearBuilt: 2016,
    propertyType: 'Retail',
    listingType: 'sale',
    daysOnMarket: 19,
  },
  {
    id: 'comm-2',
    address: '4020 Windward Plaza',
    city: 'Alpharetta',
    state: 'GA',
    zip: '30005',
    price: 14500,
    sqft: 4200,
    yearBuilt: 2020,
    propertyType: 'Office',
    listingType: 'lease',
    daysOnMarket: 11,
  },
  {
    id: 'comm-3',
    address: '96 Logistics Pkwy',
    city: 'Roswell',
    state: 'GA',
    zip: '30076',
    price: 2800000,
    sqft: 18500,
    yearBuilt: 2018,
    propertyType: 'Industrial',
    listingType: 'sale',
    daysOnMarket: 27,
  },
];

function asNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function normalizeListing(raw: RentCastListing, listingType: 'sale' | 'lease'): CommercialListing | null {
  const id = asString(raw.id) ?? asString(raw.listingId) ?? asString(raw.propertyId);
  const address = asString(raw.formattedAddress) ?? asString(raw.addressLine1) ?? asString(raw.address);
  const city = asString(raw.city);
  if (!id || !address || !city) return null;

  const photos = Array.isArray(raw.photos) ? raw.photos : [];
  const firstPhoto = photos.find((p) => typeof p === 'string') as string | undefined;

  return {
    id,
    address,
    city,
    state: asString(raw.state),
    zip: asString(raw.zipCode) ?? asString(raw.postalCode),
    price: asNumber(raw.price),
    sqft: asNumber(raw.squareFootage) ?? asNumber(raw.sqft),
    lotSize: asNumber(raw.lotSize),
    yearBuilt: asNumber(raw.yearBuilt),
    propertyType: asString(raw.propertyType) ?? asString(raw.subType) ?? 'Commercial',
    listingType,
    latitude: asNumber(raw.latitude),
    longitude: asNumber(raw.longitude),
    daysOnMarket: asNumber(raw.daysOnMarket),
    imageUrl: asString(raw.imageUrl) ?? firstPhoto,
  };
}

async function rentcastFetch(
  endpoint: string,
  params: Record<string, string>
): Promise<CommercialListing[]> {
  if (!RENTCAST_API_KEY) return [];

  const url = new URL(`${RENTCAST_BASE}${endpoint}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v) url.searchParams.set(k, v);
  });
  url.searchParams.set('limit', '30');

  const response = await fetch(url.toString(), {
    headers: {
      accept: 'application/json',
      'X-Api-Key': RENTCAST_API_KEY,
    },
  });

  if (!response.ok) {
    throw new Error(`Commercial API request failed (${response.status})`);
  }

  const data: unknown = await response.json();
  const rows = Array.isArray(data)
    ? data
    : (data as { listings?: unknown[] }).listings ?? [];

  return rows
    .map((row) => normalizeListing((row as RentCastListing), endpoint.includes('/rental/') ? 'lease' : 'sale'))
    .filter((l): l is CommercialListing => Boolean(l));
}

function applyClientFilters(listings: CommercialListing[], filters: CommercialSearchFilters): CommercialListing[] {
  const keyword = filters.keyword.trim().toLowerCase();
  const minPrice = filters.minPrice ? Number(filters.minPrice) : undefined;
  const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : undefined;

  return listings.filter((l) => {
    if (filters.propertyType && filters.propertyType !== 'all') {
      const kind = (l.propertyType ?? '').toLowerCase();
      if (!kind.includes(filters.propertyType.toLowerCase())) return false;
    }
    if (minPrice !== undefined && (l.price ?? 0) < minPrice) return false;
    if (maxPrice !== undefined && (l.price ?? 0) > maxPrice) return false;
    if (keyword) {
      const haystack = `${l.address} ${l.city} ${l.state ?? ''} ${l.propertyType ?? ''}`.toLowerCase();
      if (!haystack.includes(keyword)) return false;
    }
    return true;
  });
}

export const commercialService = {
  hasLiveApi: Boolean(RENTCAST_API_KEY),

  async search(filters: CommercialSearchFilters): Promise<CommercialListing[]> {
    if (!RENTCAST_API_KEY) {
      return applyClientFilters(FALLBACK_COMMERCIAL, filters);
    }

    const cityParam = filters.city.trim() || 'Atlanta Metro';
    const requestParams: Record<string, string> = { city: cityParam };

    if (filters.propertyType && filters.propertyType !== 'all') {
      requestParams.propertyType = filters.propertyType;
    }
    if (filters.minPrice) requestParams.minPrice = filters.minPrice;
    if (filters.maxPrice) requestParams.maxPrice = filters.maxPrice;

    const requests: Promise<CommercialListing[]>[] = [];
    if (filters.listingType === 'all' || filters.listingType === 'sale') {
      requests.push(rentcastFetch('/listings/sale', requestParams));
    }
    if (filters.listingType === 'all' || filters.listingType === 'lease') {
      requests.push(rentcastFetch('/listings/rental/long-term', requestParams));
    }

    const batches = await Promise.all(requests);
    const merged = batches.flat();
    return applyClientFilters(merged, filters);
  },
};

