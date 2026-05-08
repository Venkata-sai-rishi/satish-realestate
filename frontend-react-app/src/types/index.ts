// src/types/index.ts — Global type definitions

// ─── MLS / LISTING TYPES ─────────────────────────────────────────────────────

export interface Listing {
  listingKey:      string;
  listingId:       string | null;
  address:         string;
  fullAddress:     string;
  city:            string;
  state:           string;
  zip:             string;
  price:           number | null;
  closePrice:      number | null;
  closeDate:       string | null;
  beds:            number | null;
  baths:           number | null;
  bathsFull:       number | null;
  bathsHalf:       number | null;
  sqft:            number | null;
  lotAcres:        number | null;
  /** Lot size in sq ft when provided by MLS */
  lotSqft?:        number | null;
  propertyType:    string;
  subType:         string;
  status:          string;
  description:     string;
  latitude:        number | null;
  longitude:       number | null;
  yearBuilt:       number | null;
  subdivision:     string;
  garage:          number | null;
  hasPool:         boolean;
  daysOnMarket:    number | null;
  listDate:        string | null;
  images:          string[];
  primaryImage:    string | null;
  listOfficeName:  string;
  listAgentName:   string;
  listAgent?:      Record<string, unknown> | null;
  listOffice?:     Record<string, unknown> | null;
  buyerOfficeName: string;
  mlsFields?:      Record<string, unknown>;
}

export interface ListingsResponse {
  data:        Listing[];
  total:       number;
  page:        number;
  perPage:     number;
  totalPages:  number;
  compliance:  FmlsCompliance;
}

export interface FmlsCompliance {
  disclaimer:    string;
  dmcaUrl:       string;
  copyright:     string;
  dataProvider:  string;
  agentName:     string;
  brokerageName: string;
  agentEmail:    string;
  agentPhone?:   string;
  dataAccuracyContact?: string;
  technicalContact?: string;
  lastUpdated?:  string;
  idxLogoUrl:    string;
}

export interface OpenHouseItem {
  openHouseKey:  string | null;
  openHouseDate: string | null;
  startTime:     string | null;
  endTime:       string | null;
  remarks:       string | null;
  type:          string;
  listing:       Listing | null;
  listingKey:    string | null;
  address:       string | null;
  city:          string | null;
  listPrice:     number | null;
  beds:          number | null;
  baths:         number | null;
  primaryImage:  string | null;
}

// ─── SEARCH FILTER TYPES ─────────────────────────────────────────────────────

export interface SearchFilters {
  city?:         string;
  zip?:          string;
  minPrice?:     number | string;
  maxPrice?:     number | string;
  beds?:         number | string;
  baths?:        number | string;
  propertyType?: string;
  listingMode?:  'all' | 'sale' | 'rent';
  keyword?:      string;
  sortBy?:       'newest' | 'priceAsc' | 'priceDesc' | 'sqft';
}

export interface MapBounds {
  swLat: number;
  swLng: number;
  neLat: number;
  neLng: number;
}

// ─── LEAD / FORM TYPES ───────────────────────────────────────────────────────

export interface ContactFormData {
  firstName:        string;
  lastName:         string;
  email:            string;
  phone?:           string;
  message:          string;
  preferredContact?: 'email' | 'phone' | 'text';
  /** Honeypot — must stay empty */
  fax?:             string;
}

export interface ShowingFormData {
  firstName:       string;
  lastName:        string;
  email:           string;
  phone?:          string;
  propertyAddress: string;
  listingId?:      string;
  preferredTime?:  string;
  message?:        string;
  fax?:            string;
}

export interface ValuationFormData {
  firstName:       string;
  lastName:        string;
  email:           string;
  phone?:          string;
  fax?:            string;
  propertyAddress: string;
  city:            string;
  state?:          string;
  zip:             string;
  bedrooms?:       number;
  bathrooms?:      number;
  sqft?:           number;
  yearBuilt?:      number;
  propertyType?:   string;
  conditionRating?: number;
  hasPool?:        boolean;
  hasGarage?:      boolean;
  recentUpdates?:  string;
  timeline?:       string;
}

export interface AppointmentFormData {
  firstName:       string;
  lastName:        string;
  email:           string;
  phone?:          string;
  appointmentType: string;
  preferredDate:   string;
  preferredTime:   string;
  alternateDate?:  string;
  propertyAddress?: string;
  listingId?:      string;
  notes?:          string;
}

// ─── CMS CONTENT TYPES ───────────────────────────────────────────────────────

export interface Neighborhood {
  id:               number;
  slug:             string;
  name:             string;
  city:             string;
  tagline:          string | null;
  description:      string | null;
  heroImagePath:    string | null;
  galleryImages:    string[];
  medianHomePrice:  number | null;
  avgDaysOnMarket:  number | null;
  priceTrendPct:    number | null;
  walkabilityScore: number | null;
  schoolRating:     string | null;
  amenities:        string[];
  highlights:       string[];
  latitude:         number | null;
  longitude:        number | null;
  isFeatured:       boolean;
}

export interface School {
  id:                  number;
  name:                string;
  schoolType:          'elementary' | 'middle' | 'high' | 'private' | 'charter';
  district:            string | null;
  county:              string | null;
  city:                string | null;
  address:             string | null;
  zip:                 string | null;
  grades:              string | null;
  rating:              string | null;
  greatschoolsRating:  number | null;
  studentCount:        number | null;
  teacherStudentRatio: string | null;
  description:         string | null;
  notablePrograms:     string[];
  websiteUrl:          string | null;
  phone:               string | null;
  latitude:            number | null;
  longitude:           number | null;
}

export interface BuilderCommunity {
  id:             number;
  slug:           string;
  communityName:  string;
  builderName:    string;
  builderLogo:    string | null;
  area:           string | null;
  city:           string;
  county:         string;
  status:         'selling' | 'coming_soon' | 'limited' | 'sold_out';
  priceFrom:      number | null;
  priceTo:        number | null;
  bedsMin:        number | null;
  bedsMax:        number | null;
  sqftMin:        number | null;
  sqftMax:        number | null;
  totalHomes:     number | null;
  homesAvailable: number | null;
  description:    string | null;
  features:       string[];
  heroImage:      string | null;
  isFeatured:     boolean;
}

export interface BlogPost {
  id:              number;
  slug:            string;
  title:           string;
  excerpt:         string | null;
  body:            string | null;
  featuredImage:   string | null;
  category:        string | null;
  tags:            string[];
  publishedAt:     string | null;
  readTimeMinutes: number | null;
  viewCount:       number;
}

export interface MarketReport {
  id:               number;
  reportMonth:      number;
  reportYear:       number;
  area:             string;
  medianListPrice:  number | null;
  medianSoldPrice:  number | null;
  avgDaysOnMarket:  number | null;
  homesSold:        number | null;
  homesActive:      number | null;
  newListings:      number | null;
  listToSaleRatio:  number | null;
  monthSupply:      number | null;
  yoyPriceChange:   number | null;
  summary:          string | null;
  chartData:        Record<string, unknown> | null;
}

export interface Testimonial {
  id:              number;
  clientName:      string;
  clientLocation:  string | null;
  transactionType: string;
  rating:          number;
  reviewText:      string;
  propertySold:    string | null;
  salePrice:       number | null;
  reviewDate:      string | null;
}

export interface MarketStats {
  activeCount:  number;
  soldCount:    number;
  medianPrice:  number | null;
  avgDom:       number | null;
  spRatio:      number | null;
  city:         string;
}

// ─── API RESPONSE WRAPPERS ───────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
}

export interface PaginatedResponse<T> {
  data:       T[];
  total:      number;
  page:       number;
  perPage:    number;
  totalPages: number;
}

// ─── CALCULATOR TYPES ────────────────────────────────────────────────────────

export interface MortgageResult {
  monthlyPayment:   number;
  principal:        number;
  totalInterest:    number;
  totalPayment:     number;
  monthlyBreakdown: {
    principal:   number;
    interest:    number;
    tax:         number;
    insurance:   number;
    pmi:         number;
  };
}

export interface RentVsBuyResult {
  buyTotal:       number;
  rentTotal:      number;
  equity:         number;
  netBuyCost:     number;
  winner:         'buy' | 'rent';
  savingsAmount:  number;
}

export interface ClosingCostResult {
  lenderFees:    number;
  titleFees:     number;
  prepaids:      number;
  taxes:         number;
  total:         number;
  breakdown:     { label: string; amount: number }[];
}

// ─── STORE TYPES ─────────────────────────────────────────────────────────────

export interface SavedProperty {
  listingKey:    string;
  address:       string;
  city:          string;
  price:         number | null;
  beds:          number | null;
  baths:         number | null;
  sqft:          number | null;
  primaryImage:  string | null;
  savedAt:       string;
}

export interface SiteSettings {
  agentName:      string;
  agentEmail:     string;
  agentPhone:     string;
  brokerageName:  string;
  siteTitle:      string;
  heroHeadline:   string;
  heroSubheadline:string;
  yearsExperience:string;
}
