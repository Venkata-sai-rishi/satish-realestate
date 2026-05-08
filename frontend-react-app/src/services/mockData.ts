// src/services/mockData.ts
// ─── Full demo dataset for Satish Kurelly Real Estate ─────────────────────────
// Used when VITE_USE_MOCK_API=true (demo / staging builds)

import type {
  Listing, FmlsCompliance, ListingsResponse,
  OpenHouseItem, MarketStats,
  Neighborhood, School, BuilderCommunity,
  BlogPost, MarketReport, Testimonial, SiteSettings,
} from '@/types';

// ─── Compliance boilerplate ───────────────────────────────────────────────────
export const COMPLIANCE: FmlsCompliance = {
  disclaimer:
    'Listings identified with the FMLS IDX logo come from FMLS and are held by brokerage firms other than the owner of this website. The listing brokerage is identified in any listing details.',
  dmcaUrl:    'https://www.fmls.com/dmca',
  copyright:  `© ${new Date().getFullYear()} First Multiple Listing Service, Inc.`,
  dataProvider:  'FMLS',
  agentName:     'Satish Kurelly',
  brokerageName: 'Keller Williams Realty North Atlanta',
  agentEmail:    'satish@kurelly.com',
  idxLogoUrl:    '',
};

// ─── Realistic Unsplash photo seeds for homes ────────────────────────────────
const HOME_IMAGES = [
  [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
    'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80',
  ],
  [
    'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
  ],
  [
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800&q=80',
    'https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=800&q=80',
  ],
  [
    'https://images.unsplash.com/photo-1576941089067-2de3c901e126?w=800&q=80',
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80',
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80',
  ],
  [
    'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80',
    'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80',
    'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80',
  ],
  [
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80',
    'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&q=80',
  ],
];

// ─── Active listings ──────────────────────────────────────────────────────────
export const MOCK_LISTINGS: Listing[] = [
  {
    listingKey: 'mock-001', listingId: 'FMLS-7892341',
    address: '412 Sycamore Ridge Ct', fullAddress: '412 Sycamore Ridge Ct, Cumming, GA 30041',
    city: 'Cumming', state: 'GA', zip: '30041',
    price: 689000, closePrice: null, closeDate: null,
    beds: 5, baths: 4, bathsFull: 4, bathsHalf: 1,
    sqft: 3840, lotAcres: 0.42,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Active',
    description: 'Stunning craftsman-style home in coveted Sycamore Ridge. Soaring 10-foot ceilings, chef\'s kitchen with quartz countertops and a 48" dual-fuel range, spa-like owner\'s suite with heated floors. The fully finished basement features a media room, wet bar, and guest suite. Three-car garage. Minutes to GA-400 and top-rated Forsyth County schools.',
    latitude: 34.2073, longitude: -84.1400,
    yearBuilt: 2019, subdivision: 'Sycamore Ridge',
    garage: 3, hasPool: true, daysOnMarket: 8,
    listDate: '2026-04-26',
    images: HOME_IMAGES[0], primaryImage: HOME_IMAGES[0][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: '',
  },
  {
    listingKey: 'mock-002', listingId: 'FMLS-7891022',
    address: '1840 Roseberry Ln', fullAddress: '1840 Roseberry Ln, Alpharetta, GA 30022',
    city: 'Alpharetta', state: 'GA', zip: '30022',
    price: 925000, closePrice: null, closeDate: null,
    beds: 6, baths: 5, bathsFull: 5, bathsHalf: 0,
    sqft: 5200, lotAcres: 0.65,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Active',
    description: 'Resort-style living in one of Alpharetta\'s most sought-after communities. This 6-bed executive home boasts a gourmet kitchen open to a vaulted keeping room, a wraparound porch, and a saltwater pool with spa and outdoor kitchen. The owner\'s suite is a private retreat with a morning bar and dual walk-in closets. Three fireplaces, 4-car garage, and a putting green.',
    latitude: 34.0754, longitude: -84.2941,
    yearBuilt: 2020, subdivision: 'The Manor',
    garage: 4, hasPool: true, daysOnMarket: 4,
    listDate: '2026-04-30',
    images: HOME_IMAGES[1], primaryImage: HOME_IMAGES[1][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: '',
  },
  {
    listingKey: 'mock-003', listingId: 'FMLS-7888831',
    address: '560 Horseshoe Bend Pkwy', fullAddress: '560 Horseshoe Bend Pkwy, Roswell, GA 30076',
    city: 'Roswell', state: 'GA', zip: '30076',
    price: 575000, closePrice: null, closeDate: null,
    beds: 4, baths: 3, bathsFull: 3, bathsHalf: 0,
    sqft: 2960, lotAcres: 0.35,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Active',
    description: 'Beautifully updated traditional in the heart of Horseshoe Bend. New kitchen with white shaker cabinets, waterfall island, and SS appliances. Hardwood floors throughout the main level. The backyard oasis features a heated pebble-tec pool, pergola, and fire pit — perfect for entertaining. Walk to top-rated schools and the community\'s 18-hole golf course.',
    latitude: 34.0232, longitude: -84.3963,
    yearBuilt: 2015, subdivision: 'Horseshoe Bend',
    garage: 2, hasPool: true, daysOnMarket: 14,
    listDate: '2026-04-20',
    images: HOME_IMAGES[2], primaryImage: HOME_IMAGES[2][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: '',
  },
  {
    listingKey: 'mock-004', listingId: 'FMLS-7887654',
    address: '2218 Haw Creek Dr', fullAddress: '2218 Haw Creek Dr, Johns Creek, GA 30097',
    city: 'Johns Creek', state: 'GA', zip: '30097',
    price: 799000, closePrice: null, closeDate: null,
    beds: 5, baths: 4, bathsFull: 4, bathsHalf: 1,
    sqft: 4450, lotAcres: 0.55,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Active',
    description: 'Exceptional craftsman home in gated Haw Creek Estates. Stunning two-story foyer opens to a formal dining room and a light-filled great room with coffered ceilings. Chef\'s kitchen features a 10-foot island, double ovens, and a butler\'s pantry. Four-season sunroom and covered lanai with built-in grill. Walk to Chattahoochee River parks.',
    latitude: 34.0289, longitude: -84.1999,
    yearBuilt: 2018, subdivision: 'Haw Creek Estates',
    garage: 3, hasPool: false, daysOnMarket: 21,
    listDate: '2026-04-13',
    images: HOME_IMAGES[3], primaryImage: HOME_IMAGES[3][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: '',
  },
  {
    listingKey: 'mock-005', listingId: 'FMLS-7886211',
    address: '89 Old Mill Trace', fullAddress: '89 Old Mill Trace, Milton, GA 30004',
    city: 'Milton', state: 'GA', zip: '30004',
    price: 1195000, closePrice: null, closeDate: null,
    beds: 6, baths: 6, bathsFull: 5, bathsHalf: 2,
    sqft: 6100, lotAcres: 1.2,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Active',
    description: 'One-of-a-kind equestrian estate on 1.2 private acres in the heart of Milton. This magazine-worthy home features a grand foyer with dual staircases, a paneled library, and a gourmet kitchen with La Cornue range. The primary wing includes a sitting room, dual bathrooms, and custom closets. Pool, 3-stall barn, and fenced paddock.',
    latitude: 34.1354, longitude: -84.3066,
    yearBuilt: 2017, subdivision: 'Milton Equestrian Estates',
    garage: 4, hasPool: true, daysOnMarket: 3,
    listDate: '2026-05-01',
    images: HOME_IMAGES[4], primaryImage: HOME_IMAGES[4][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: '',
  },
  {
    listingKey: 'mock-006', listingId: 'FMLS-7884990',
    address: '334 Canton Hwy', fullAddress: '334 Canton Hwy, Canton, GA 30115',
    city: 'Canton', state: 'GA', zip: '30115',
    price: 445000, closePrice: null, closeDate: null,
    beds: 4, baths: 3, bathsFull: 3, bathsHalf: 0,
    sqft: 2640, lotAcres: 0.28,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Active',
    description: 'Move-in ready 4-bedroom home with an open floorplan in Canton\'s popular Towne Mill community. Granite counters, stainless appliances, and luxury vinyl plank flooring throughout. Large covered patio overlooks a level, fenced backyard. Community amenities include a clubhouse, resort-style pool, tennis, and trails.',
    latitude: 34.2394, longitude: -84.4916,
    yearBuilt: 2021, subdivision: 'Towne Mill',
    garage: 2, hasPool: false, daysOnMarket: 32,
    listDate: '2026-04-02',
    images: HOME_IMAGES[5], primaryImage: HOME_IMAGES[5][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: '',
  },
  {
    listingKey: 'mock-007', listingId: 'FMLS-7883401',
    address: '5711 Suwanee Creek Ct', fullAddress: '5711 Suwanee Creek Ct, Suwanee, GA 30024',
    city: 'Suwanee', state: 'GA', zip: '30024',
    price: 615000, closePrice: null, closeDate: null,
    beds: 5, baths: 4, bathsFull: 4, bathsHalf: 0,
    sqft: 3600, lotAcres: 0.38,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Active',
    description: 'Impeccable 5-bedroom home on a quiet cul-de-sac in North Gwinnett. Remodeled kitchen with soft-close white cabinetry and a huge island. The finished terrace level has a home theater, game room, and full bath. Private backyard with a screened porch and fire pit area. Walkable to award-winning schools and Suwanee Town Center.',
    latitude: 34.0510, longitude: -84.0660,
    yearBuilt: 2016, subdivision: 'Suwanee Creek',
    garage: 3, hasPool: false, daysOnMarket: 11,
    listDate: '2026-04-23',
    images: HOME_IMAGES[0], primaryImage: HOME_IMAGES[0][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: '',
  },
  {
    listingKey: 'mock-008', listingId: 'FMLS-7882188',
    address: '774 Woodstock Blvd', fullAddress: '774 Woodstock Blvd, Woodstock, GA 30189',
    city: 'Woodstock', state: 'GA', zip: '30189',
    price: 499000, closePrice: null, closeDate: null,
    beds: 4, baths: 3, bathsFull: 3, bathsHalf: 1,
    sqft: 2980, lotAcres: 0.31,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Active',
    description: 'Charming farmhouse-style home one mile from downtown Woodstock. Shiplap accent walls, barn doors, and designer lighting throughout. Updated kitchen with quartz counters, farmhouse sink, and open shelving. Large fenced backyard with a new Trex deck. Finished basement perfect for a home office or gym. Highly rated school district.',
    latitude: 34.1015, longitude: -84.5194,
    yearBuilt: 2014, subdivision: 'Woodstock Crossing',
    garage: 2, hasPool: false, daysOnMarket: 18,
    listDate: '2026-04-16',
    images: HOME_IMAGES[1], primaryImage: HOME_IMAGES[1][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: '',
  },
];

// ─── Sold listings ────────────────────────────────────────────────────────────
export const MOCK_SOLD: Listing[] = [
  {
    listingKey: 'sold-001', listingId: 'FMLS-7801234',
    address: '3302 Windmill Creek Ct', fullAddress: '3302 Windmill Creek Ct, Cumming, GA 30040',
    city: 'Cumming', state: 'GA', zip: '30040',
    price: 590000, closePrice: 615000, closeDate: '2026-04-18',
    beds: 5, baths: 4, bathsFull: 4, bathsHalf: 0,
    sqft: 3500, lotAcres: 0.45,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Closed',
    description: 'Sold over asking price in 4 days. Gorgeous craftsman with 3-car garage.',
    latitude: 34.2100, longitude: -84.1500,
    yearBuilt: 2018, subdivision: 'Windmill Creek',
    garage: 3, hasPool: false, daysOnMarket: 4,
    listDate: '2026-04-14',
    images: HOME_IMAGES[2], primaryImage: HOME_IMAGES[2][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: 'ReMax Center',
  },
  {
    listingKey: 'sold-002', listingId: 'FMLS-7799887',
    address: '1120 Polo Club Dr', fullAddress: '1120 Polo Club Dr, Alpharetta, GA 30004',
    city: 'Alpharetta', state: 'GA', zip: '30004',
    price: 850000, closePrice: 862000, closeDate: '2026-04-05',
    beds: 6, baths: 5, bathsFull: 5, bathsHalf: 1,
    sqft: 4800, lotAcres: 0.7,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Closed',
    description: 'Multiple offers. Sold in 6 days.',
    latitude: 34.0765, longitude: -84.3000,
    yearBuilt: 2016, subdivision: 'Polo Club',
    garage: 3, hasPool: true, daysOnMarket: 6,
    listDate: '2026-03-30',
    images: HOME_IMAGES[3], primaryImage: HOME_IMAGES[3][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: 'Atlanta Fine Homes',
  },
  {
    listingKey: 'sold-003', listingId: 'FMLS-7788001',
    address: '250 Ivy Glen Cir', fullAddress: '250 Ivy Glen Cir, Roswell, GA 30075',
    city: 'Roswell', state: 'GA', zip: '30075',
    price: 510000, closePrice: 522500, closeDate: '2026-03-22',
    beds: 4, baths: 3, bathsFull: 3, bathsHalf: 0,
    sqft: 2800, lotAcres: 0.3,
    propertyType: 'Residential', subType: 'Single Family Residence',
    status: 'Closed',
    description: 'Beautifully updated traditional. Sold over list price.',
    latitude: 34.0198, longitude: -84.3616,
    yearBuilt: 2013, subdivision: 'Ivy Glen',
    garage: 2, hasPool: false, daysOnMarket: 9,
    listDate: '2026-03-13',
    images: HOME_IMAGES[4], primaryImage: HOME_IMAGES[4][0],
    listOfficeName: 'Keller Williams Realty North Atlanta', listAgentName: 'Satish Kurelly', buyerOfficeName: 'Harry Norman Realtors',
  },
];

// ─── Open houses ─────────────────────────────────────────────────────────────
export const MOCK_OPEN_HOUSES: OpenHouseItem[] = [
  {
    openHouseKey: 'oh-001',
    openHouseDate: '2026-05-10',
    startTime: '14:00',
    endTime: '16:00',
    remarks: 'Refreshments provided. Meet Satish and tour this stunning craftsman!',
    type: 'Public',
    listing: MOCK_LISTINGS[0],
    listingKey: 'mock-001',
    address: '412 Sycamore Ridge Ct',
    city: 'Cumming',
    listPrice: 689000,
    beds: 5, baths: 4,
    primaryImage: HOME_IMAGES[0][0],
  },
  {
    openHouseKey: 'oh-002',
    openHouseDate: '2026-05-11',
    startTime: '13:00',
    endTime: '15:00',
    remarks: 'Come see the resort-style backyard in person!',
    type: 'Public',
    listing: MOCK_LISTINGS[2],
    listingKey: 'mock-003',
    address: '560 Horseshoe Bend Pkwy',
    city: 'Roswell',
    listPrice: 575000,
    beds: 4, baths: 3,
    primaryImage: HOME_IMAGES[2][0],
  },
  {
    openHouseKey: 'oh-003',
    openHouseDate: '2026-05-10',
    startTime: '12:00',
    endTime: '15:00',
    remarks: 'Broker Open — agents welcome with buyers.',
    type: 'Broker',
    listing: MOCK_LISTINGS[1],
    listingKey: 'mock-002',
    address: '1840 Roseberry Ln',
    city: 'Alpharetta',
    listPrice: 925000,
    beds: 6, baths: 5,
    primaryImage: HOME_IMAGES[1][0],
  },
];

// ─── Market stats per city ────────────────────────────────────────────────────
const MARKET_STATS: Record<string, MarketStats> = {
  Cumming:    { activeCount: 342, soldCount: 148, medianPrice: 624000, avgDom: 19, spRatio: 0.98, city: 'Cumming' },
  Alpharetta: { activeCount: 218, soldCount: 102, medianPrice: 875000, avgDom: 14, spRatio: 0.99, city: 'Alpharetta' },
  Roswell:    { activeCount: 195, soldCount: 88,  medianPrice: 582000, avgDom: 22, spRatio: 0.97, city: 'Roswell' },
  'Johns Creek': { activeCount: 167, soldCount: 74, medianPrice: 712000, avgDom: 17, spRatio: 0.98, city: 'Johns Creek' },
  Milton:     { activeCount: 124, soldCount: 49,  medianPrice: 985000, avgDom: 28, spRatio: 0.96, city: 'Milton' },
  Canton:     { activeCount: 289, soldCount: 131, medianPrice: 445000, avgDom: 25, spRatio: 0.97, city: 'Canton' },
  Woodstock:  { activeCount: 256, soldCount: 118, medianPrice: 498000, avgDom: 21, spRatio: 0.98, city: 'Woodstock' },
  Suwanee:    { activeCount: 178, soldCount: 79,  medianPrice: 608000, avgDom: 16, spRatio: 0.99, city: 'Suwanee' },
};

export function getMockMarketStats(city = 'Cumming'): MarketStats {
  return MARKET_STATS[city] ?? MARKET_STATS['Cumming'];
}

// ─── Neighborhoods ────────────────────────────────────────────────────────────
export const MOCK_NEIGHBORHOODS: Neighborhood[] = [
  {
    id: 1, slug: 'sycamore-ridge', name: 'Sycamore Ridge', city: 'Cumming',
    tagline: 'Established luxury in the heart of Forsyth County',
    description: 'Sycamore Ridge is one of Cumming\'s premier gated communities, known for its mature hardwood trees, resort-style amenities, and top-rated schools. Residents enjoy a clubhouse, swim/tennis complex, and easy access to GA-400.',
    heroImagePath: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200&q=80',
    galleryImages: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80'],
    medianHomePrice: 685000, avgDaysOnMarket: 18, priceTrendPct: 6.4,
    walkabilityScore: 42, schoolRating: 'A+',
    amenities: ['Gated Entry', 'Clubhouse', 'Pool', 'Tennis', 'Walking Trails'],
    highlights: ['Top-rated Forsyth County Schools', 'Minutes to GA-400', 'Lake access'],
    latitude: 34.2073, longitude: -84.1400, isFeatured: true,
  },
  {
    id: 2, slug: 'the-manor', name: 'The Manor Golf & Country Club', city: 'Alpharetta',
    tagline: 'Guard-gated golf community with world-class amenities',
    description: 'The Manor is Milton/Alpharetta\'s most prestigious guard-gated community surrounding a private Tom Watson–designed golf course. Amenities rival five-star resorts: fine dining, a full spa, tennis complex, and swim center.',
    heroImagePath: 'https://images.unsplash.com/photo-1604014237800-1c9102c219da?w=1200&q=80',
    galleryImages: [],
    medianHomePrice: 1200000, avgDaysOnMarket: 31, priceTrendPct: 4.8,
    walkabilityScore: 25, schoolRating: 'A+',
    amenities: ['Guard-Gated', '18-Hole Golf', 'Full Spa', 'Fine Dining', 'Tennis', 'Pool'],
    highlights: ['Tom Watson golf course', 'Top Milton schools', 'Luxury estate lots'],
    latitude: 34.1250, longitude: -84.3100, isFeatured: true,
  },
  {
    id: 3, slug: 'horseshoe-bend', name: 'Horseshoe Bend', city: 'Roswell',
    tagline: 'Golf & pool community with Chattahoochee access',
    description: 'Horseshoe Bend is Roswell\'s favorite established community. An 18-hole golf course winds through custom homes with a strong HOA, pools, tennis, and proximity to the Chattahoochee River trails. Great for families and outdoor enthusiasts.',
    heroImagePath: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1200&q=80',
    galleryImages: [],
    medianHomePrice: 570000, avgDaysOnMarket: 22, priceTrendPct: 5.2,
    walkabilityScore: 55, schoolRating: 'A',
    amenities: ['18-Hole Golf', 'Community Pools', 'Tennis', 'River Trails'],
    highlights: ['Walk to Chattahoochee River', 'Award-winning Roswell schools', 'Active HOA'],
    latitude: 34.0232, longitude: -84.3963, isFeatured: false,
  },
];

// ─── Schools ──────────────────────────────────────────────────────────────────
export const MOCK_SCHOOLS: School[] = [
  {
    id: 1, name: 'Forsyth Central High School', schoolType: 'high',
    district: 'Forsyth County Schools', county: 'Forsyth', city: 'Cumming', zip: '30040',
    address: '1201 Tribble Gap Rd', grades: '9-12', rating: 'A+',
    greatschoolsRating: 9, studentCount: 2400, teacherStudentRatio: '1:16',
    description: 'Forsyth Central is consistently ranked among the top high schools in Georgia, offering 30+ AP courses, a nationally recognized STEM magnet, and championship athletics.',
    notablePrograms: ['STEM Magnet', 'AP Capstone', 'Dual Enrollment', 'IB Preparation'],
    websiteUrl: 'https://www.forsyth.k12.ga.us',
    phone: '(770) 887-2461', latitude: 34.2050, longitude: -84.1550,
  },
  {
    id: 2, name: 'Lambert High School', schoolType: 'high',
    district: 'Forsyth County Schools', county: 'Forsyth', city: 'Suwanee', zip: '30024',
    address: '805 Nichols Rd', grades: '9-12', rating: 'A+',
    greatschoolsRating: 10, studentCount: 2800, teacherStudentRatio: '1:15',
    description: 'Regularly ranked Georgia\'s #1 public high school. Lambert is known for Academic Decathlon national championships, performing arts, and elite college placement.',
    notablePrograms: ['Academic Decathlon', 'Governor\'s Honors', 'Theatre Arts', 'IB Programme'],
    websiteUrl: 'https://www.forsyth.k12.ga.us',
    phone: '(770) 888-3946', latitude: 34.0600, longitude: -84.0800,
  },
  {
    id: 3, name: 'Johns Creek High School', schoolType: 'high',
    district: 'Fulton County Schools', county: 'Fulton', city: 'Johns Creek', zip: '30097',
    address: '5575 State Bridge Rd', grades: '9-12', rating: 'A',
    greatschoolsRating: 9, studentCount: 2200, teacherStudentRatio: '1:17',
    description: 'One of metro Atlanta\'s highest-performing high schools, serving the affluent Johns Creek community with strong STEM and fine arts programs.',
    notablePrograms: ['STEM Academy', 'AP Scholars', 'Music & Theater', 'Robotics'],
    websiteUrl: 'https://www.fultonschools.org',
    phone: '(470) 254-7800', latitude: 34.0289, longitude: -84.2000,
  },
];

// ─── Builder communities ──────────────────────────────────────────────────────
export const MOCK_COMMUNITIES: BuilderCommunity[] = [
  {
    id: 1, slug: 'toll-brothers-at-vickery-lake', communityName: 'Vickery Lake',
    builderName: 'Toll Brothers', builderLogo: null,
    area: 'Forsyth County', city: 'Cumming', county: 'Forsyth',
    status: 'selling', priceFrom: 750000, priceTo: 1100000,
    bedsMin: 4, bedsMax: 6, sqftMin: 3800, sqftMax: 5500,
    totalHomes: 120, homesAvailable: 14,
    description: 'Toll Brothers\' newest luxury community in Forsyth County. Lakefront homesites with dock permits available. Award-winning designs with included designer upgrades.',
    features: ['Lakefront Lots', 'Dock Permits', 'Clubhouse', 'Pool', 'Gated'],
    heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
    isFeatured: true,
  },
  {
    id: 2, slug: 'drb-group-at-canton-crossing', communityName: 'Canton Crossing',
    builderName: 'DRB Group', builderLogo: null,
    area: 'Cherokee County', city: 'Canton', county: 'Cherokee',
    status: 'selling', priceFrom: 399000, priceTo: 580000,
    bedsMin: 3, bedsMax: 5, sqftMin: 2200, sqftMax: 3400,
    totalHomes: 220, homesAvailable: 38,
    description: 'Affordable new construction in Cherokee County\'s fastest-growing corridor. Close to shopping, dining, and I-575. Move-in ready homes available.',
    features: ['Swim/Tennis', 'Clubhouse', 'Walking Trails', 'Move-in Ready'],
    heroImage: 'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800&q=80',
    isFeatured: false,
  },
];

// ─── Blog posts ───────────────────────────────────────────────────────────────
export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: 1, slug: 'forsyth-county-market-update-may-2026',
    title: 'Forsyth County Market Update: May 2026',
    excerpt: 'Inventory is rising slightly, but demand remains strong. Here\'s what buyers and sellers need to know heading into summer.',
    body: '## Market Overview\n\nThe Forsyth County real estate market continues its strong performance heading into summer 2026. Active inventory has risen 12% compared to this time last year, offering buyers slightly more options — yet median list prices are up 6.4% year-over-year, reflecting sustained demand from Atlanta metro buyers priced out of Buckhead and Midtown.\n\n**Key stats for April 2026:**\n- Median list price: $624,000 (+6.4% YoY)\n- Median sold price: $618,000\n- Average days on market: 19\n- List-to-sale ratio: 98.2%\n\n## What This Means for Buyers\n\nYou\'ll find slightly less competition than the frenzied 2021–2023 market, but well-priced homes in top school districts still attract multiple offers within days. Pre-approval is essential, and working with an experienced local agent gives you a critical edge.\n\n## What This Means for Sellers\n\nIf you\'ve been thinking of selling, now is still an excellent time. The spring selling season is in full swing, buyer demand from North Atlanta relocation remains robust, and interest rates — while higher than pandemic lows — have stabilized in the 6.5–7% range, keeping qualified buyers active.',
    featuredImage: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80',
    category: 'Market Update', tags: ['Forsyth County', 'Market Stats', 'Buyers', 'Sellers'],
    publishedAt: '2026-05-01', readTimeMinutes: 4, viewCount: 312,
  },
  {
    id: 2, slug: 'top-5-neighborhoods-alpharetta-2026',
    title: 'Top 5 Neighborhoods to Consider in Alpharetta Right Now',
    excerpt: 'From gated golf communities to walkable downtown villages — here are the hottest Alpharetta neighborhoods in 2026.',
    body: '## 1. The Manor Golf & Country Club\n\nThe crown jewel of the Alpharetta/Milton border. Guard-gated with a Tom Watson-designed course, The Manor offers estate-caliber homes starting around $1.2M. If luxury and exclusivity are your priorities, this is the benchmark.\n\n## 2. Windward\n\nOne of North Atlanta\'s original master-planned communities. Windward wraps around Lake Windward with 195 acres of water, extensive trails, and every price point from townhomes to $2M+ lakefront custom builds.\n\n## 3. Polo Fields\n\nFamilies love Polo Fields for its award-winning Fulton County schools, active HOA, and beautiful streetscapes. Homes typically range from $700K–$950K.\n\n## 4. Webb Bridge Park Area\n\nThe walkability champion. Single-family homes and townhomes within walking distance of Alpharetta City Center, farmers markets, and the Alpha Loop trail network.\n\n## 5. Avalon / Downtown Alpharetta\n\nFor those who want an urban-suburban lifestyle, the streets near Avalon and historic Downtown Alpharetta offer new townhomes, luxury condos, and renovated cottage-style homes with unbeatable walkability.',
    featuredImage: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200&q=80',
    category: 'Neighborhood Guides', tags: ['Alpharetta', 'Neighborhoods', 'Buyers'],
    publishedAt: '2026-04-22', readTimeMinutes: 6, viewCount: 487,
  },
  {
    id: 3, slug: 'first-time-buyer-guide-georgia-2026',
    title: 'First-Time Buyer\'s Complete Guide to Georgia Real Estate',
    excerpt: 'Everything you need to know — from pre-approval to closing day — when buying your first home in Georgia.',
    body: '## Step 1: Get Pre-Approved\n\nBefore you fall in love with a home, know your budget. Contact a licensed Georgia lender and get a pre-approval letter — not just a pre-qualification. Sellers require it with any offer.\n\n## Step 2: Understand Georgia Closing Costs\n\nExpect 2–4% of the purchase price in closing costs. Georgia-specific costs include:\n- Intangible tax: 0.3% of the loan amount\n- State transfer tax: $1 per $1,000 of purchase price\n- Attorney fees (Georgia requires a real estate attorney at closing)\n\n## Step 3: Work With a Buyer\'s Agent\n\nIn Georgia, buyer representation is typically paid by the seller\'s side — so working with an experienced buyer\'s agent costs you nothing and gives you expert negotiation support, local market knowledge, and protection throughout the process.',
    featuredImage: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=1200&q=80',
    category: 'Buyer Resources', tags: ['First-Time Buyers', 'How-To', 'Georgia'],
    publishedAt: '2026-04-10', readTimeMinutes: 8, viewCount: 701,
  },
];

// ─── Market reports ───────────────────────────────────────────────────────────
export const MOCK_MARKET_REPORTS: MarketReport[] = [
  {
    id: 1, reportMonth: 4, reportYear: 2026, area: 'Forsyth County',
    medianListPrice: 624000, medianSoldPrice: 618000, avgDaysOnMarket: 19,
    homesSold: 148, homesActive: 342, newListings: 201,
    listToSaleRatio: 0.982, monthSupply: 2.3, yoyPriceChange: 6.4,
    summary: 'Strong spring market with rising inventory but sustained demand. Median prices up 6.4% YoY.',
    chartData: { months: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'], median: [592000, 588000, 596000, 605000, 614000, 618000] },
  },
  {
    id: 2, reportMonth: 3, reportYear: 2026, area: 'Forsyth County',
    medianListPrice: 614000, medianSoldPrice: 609000, avgDaysOnMarket: 21,
    homesSold: 132, homesActive: 298, newListings: 189,
    listToSaleRatio: 0.979, monthSupply: 2.6, yoyPriceChange: 5.8,
    summary: 'March saw accelerating demand as spring buyers entered the market.',
    chartData: null,
  },
];

// ─── Testimonials ─────────────────────────────────────────────────────────────
export const MOCK_TESTIMONIALS: Testimonial[] = [
  {
    id: 1, clientName: 'Priya & Raj Nair', clientLocation: 'Cumming, GA',
    transactionType: 'Buyer', rating: 5,
    reviewText: 'Satish is simply the best. We relocated from San Jose and had to buy our home entirely over video calls. He FaceTimed us through six homes, gave brutally honest assessments, and helped us win in a multiple-offer situation — $25k under our budget. We\'ve been in our dream home for two years now and couldn\'t be happier.',
    propertySold: '412 Sycamore Ridge Ct, Cumming', salePrice: 689000, reviewDate: '2026-03-15',
  },
  {
    id: 2, clientName: 'Jennifer & Mark Whitfield', clientLocation: 'Alpharetta, GA',
    transactionType: 'Seller', rating: 5,
    reviewText: 'We interviewed four agents and chose Satish because of his detailed market analysis and marketing plan. He listed on Thursday, had 14 showings that weekend, and we accepted an all-cash offer above asking on Sunday. The whole process was seamless. Professional, responsive, and knowledgeable doesn\'t begin to cover it.',
    propertySold: '1840 Roseberry Ln, Alpharetta', salePrice: 944000, reviewDate: '2026-02-28',
  },
  {
    id: 3, clientName: 'David Thornton', clientLocation: 'Roswell, GA',
    transactionType: 'Buyer', rating: 5,
    reviewText: 'As a first-time buyer, I was completely lost. Satish walked me through every step patiently — from understanding the offer to navigating the inspection process. He found me an off-market property that hadn\'t even been listed yet. Six months in and I love my home. Satish is the real deal.',
    propertySold: '560 Horseshoe Bend Pkwy, Roswell', salePrice: 575000, reviewDate: '2026-01-20',
  },
  {
    id: 4, clientName: 'Lisa & Tom Patel', clientLocation: 'Johns Creek, GA',
    transactionType: 'Buyer + Seller', rating: 5,
    reviewText: 'Satish handled both our sale and our purchase simultaneously — coordinating timing so we never had to worry about being caught without a home. We sold above ask, bought below ask, and moved once. That kind of orchestration takes skill and local market knowledge. We\'re recommending him to everyone.',
    propertySold: '2218 Haw Creek Dr, Johns Creek', salePrice: 812000, reviewDate: '2025-12-10',
  },
  {
    id: 5, clientName: 'Rebecca Huang', clientLocation: 'Milton, GA',
    transactionType: 'Buyer', rating: 5,
    reviewText: 'Buying a luxury home in Milton required someone who truly understands that market. Satish had been inside dozens of homes in our target communities and knew every nuance. He spotted issues during walkthroughs that our inspector later confirmed, saving us significant repair costs. Exceptional judgment and integrity.',
    propertySold: '89 Old Mill Trace, Milton', salePrice: 1195000, reviewDate: '2025-11-05',
  },
];

// ─── Site settings ────────────────────────────────────────────────────────────
export const MOCK_SITE_SETTINGS: SiteSettings = {
  agentName:       'Satish Kurelly',
  agentEmail:      'satish@kurelly.com',
  agentPhone:      '(770) 555-0147',
  brokerageName:   'Keller Williams Realty North Atlanta',
  siteTitle:       'Satish Kurelly Real Estate',
  heroHeadline:    'Your Guide to Georgia Living',
  heroSubheadline: 'Expert real estate across Metro Atlanta, Cumming, Alpharetta, Roswell & beyond — powered by live FMLS data and 14+ years of local expertise.',
  yearsExperience: '14',
};

// ─── Helper: paginate any array ───────────────────────────────────────────────
export function paginate<T>(items: T[], page = 1, perPage = 20) {
  const total      = items.length;
  const totalPages = Math.ceil(total / perPage);
  const start      = (page - 1) * perPage;
  const data       = items.slice(start, start + perPage);
  return { data, total, page, perPage, totalPages };
}

// ─── Filter listings helper ───────────────────────────────────────────────────
export function filterListings(
  all: Listing[],
  filters: {
    city?: string; zip?: string;
    minPrice?: number | string; maxPrice?: number | string;
    beds?: number | string; baths?: number | string;
    propertyType?: string; keyword?: string;
    listingMode?: 'all' | 'sale' | 'rent';
    sortBy?: string;
  }
): Listing[] {
  let result = [...all];
  if ((filters.listingMode ?? 'sale') === 'sale') {
    result = result.filter(l => !/lease|rent/i.test(`${l.propertyType} ${l.subType}`));
  }
  if (filters.listingMode === 'rent') {
    result = result.filter(l => /lease|rent/i.test(`${l.propertyType} ${l.subType}`));
  }
  if (filters.city)        result = result.filter(l => l.city.toLowerCase().includes(String(filters.city).toLowerCase()));
  if (filters.zip)         result = result.filter(l => l.zip === String(filters.zip));
  if (filters.minPrice)    result = result.filter(l => (l.closePrice ?? l.price ?? 0) >= Number(filters.minPrice));
  if (filters.maxPrice)    result = result.filter(l => (l.closePrice ?? l.price ?? 0) <= Number(filters.maxPrice));
  if (filters.beds)        result = result.filter(l => (l.beds ?? 0) >= Number(filters.beds));
  if (filters.baths)       result = result.filter(l => (l.baths ?? 0) >= Number(filters.baths));
  if (filters.propertyType && filters.propertyType !== 'all') {
    const type = String(filters.propertyType).toLowerCase();
    result = result.filter(l =>
      l.propertyType.toLowerCase().includes(type) ||
      l.subType.toLowerCase().includes(type)
    );
  }
  if (filters.keyword) {
    const kw = String(filters.keyword).toLowerCase();
    result = result.filter(l =>
      l.address.toLowerCase().includes(kw) ||
      l.city.toLowerCase().includes(kw) ||
      l.subdivision.toLowerCase().includes(kw) ||
      l.description.toLowerCase().includes(kw)
    );
  }
  // Sort
  switch (filters.sortBy) {
    case 'priceAsc':  result.sort((a, b) => (a.price ?? 0) - (b.price ?? 0)); break;
    case 'priceDesc': result.sort((a, b) => (b.price ?? 0) - (a.price ?? 0)); break;
    case 'sqft':      result.sort((a, b) => (b.sqft ?? 0) - (a.sqft ?? 0)); break;
    default:          result.sort((a, b) => new Date(b.listDate ?? 0).getTime() - new Date(a.listDate ?? 0).getTime());
  }
  return result;
}
