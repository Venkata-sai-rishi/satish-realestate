// src/pages/MapSearchPage.tsx

import { useState, useCallback, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { mlsService } from '@/services/mlsService';
import { formatPriceFull } from '@/utils';
import type { Listing, MapBounds, SearchFilters } from '@/types';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

// Fix Leaflet default marker icon issue with Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom terracotta marker
const createCustomIcon = (price: number | null, active: boolean) =>
  L.divIcon({
    className: '',
    html: `<div style="
      background:${active ? '#b5451b' : '#44403c'};
      color:white;
      padding:4px 8px;
      border-radius:20px;
      font-size:11px;
      font-weight:700;
      white-space:nowrap;
      box-shadow:0 2px 8px rgba(0,0,0,0.25);
      border:2px solid ${active ? '#c94e20' : '#78716c'};
      font-family:DM Sans,sans-serif;
    ">${price ? '$' + Math.round(price / 1000) + 'K' : '—'}</div>`,
    iconSize: [60, 28],
    iconAnchor: [30, 14],
  });

function MapEvents({ onBoundsChange }: { onBoundsChange: (b: MapBounds) => void }) {
  const map = useMapEvents({
    moveend: () => {
      const b = map.getBounds();
      onBoundsChange({
        swLat: b.getSouthWest().lat, swLng: b.getSouthWest().lng,
        neLat: b.getNorthEast().lat, neLng: b.getNorthEast().lng,
      });
    },
    zoomend: () => {
      const b = map.getBounds();
      onBoundsChange({
        swLat: b.getSouthWest().lat, swLng: b.getSouthWest().lng,
        neLat: b.getNorthEast().lat, neLng: b.getNorthEast().lng,
      });
    },
  });
  return null;
}

export default function MapSearchPage() {
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [filters,  setFilters]  = useState<Partial<SearchFilters>>({});
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cumming GA center
  const center: [number, number] = [34.2073, -84.1401];

  const loadListings = useCallback(async (bounds: MapBounds, f: Partial<SearchFilters> = {}) => {
    setLoading(true);
    try {
      const res = await mlsService.getMapListings(bounds, f);
      setListings(res.data);
    } catch {
      // Silent fail on map
    } finally {
      setLoading(false);
    }
  }, []);

  const handleBoundsChange = useCallback((bounds: MapBounds) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => loadListings(bounds, filters), 600);
  }, [loadListings, filters]);

  const updateFilter = (k: keyof SearchFilters, v: string) => {
    setFilters(prev => ({ ...prev, [k]: v }));
  };

  const PRICE_OPTS = [['','Any'],['200000','$200K'],['400000','$400K'],['600000','$600K'],['800000','$800K'],['1000000','$1M+']];

  const inp = 'h-9 px-3 rounded-md border border-border bg-white text-[13px] text-stone outline-none focus:border-tc transition-all font-sans';

  return (
    <div className="relative h-[calc(100vh-62px)] flex flex-col">
      {/* Filters bar */}
      <div className="bg-white border-b border-border px-4 py-2.5 flex items-center gap-3 flex-wrap z-10 flex-shrink-0">
        <span className="text-[11px] font-bold tracking-[1.5px] uppercase text-warm-2 mr-1">Filter:</span>
        <select className={inp} onChange={e => updateFilter('minPrice', e.target.value)}>
          <option value="">Min Price</option>
          {PRICE_OPTS.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select className={inp} onChange={e => updateFilter('maxPrice', e.target.value)}>
          <option value="">Max Price</option>
          {PRICE_OPTS.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select className={inp} onChange={e => updateFilter('beds', e.target.value)}>
          <option value="">Any Beds</option>
          {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}+ bd</option>)}
        </select>
        <select className={inp} onChange={e => updateFilter('baths', e.target.value)}>
          <option value="">Any Baths</option>
          {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}+ ba</option>)}
        </select>
        <select className={inp} onChange={e => updateFilter('propertyType', e.target.value)}>
          <option value="">Any Type</option>
          <option value="Residential">Residential</option>
          <option value="Condominium">Condo</option>
          <option value="Townhouse">Townhouse</option>
        </select>
        <div className="ml-auto flex items-center gap-2 text-[12px] text-warm-2">
          {loading && <Loader2 size={14} className="animate-spin text-tc" />}
          <span><strong className="text-stone">{listings.length}</strong> listings on map</span>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer center={center} zoom={13} style={{ width: '100%', height: '100%' }} zoomControl={true}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <MapEvents onBoundsChange={handleBoundsChange} />
          {listings.filter(l => l.latitude && l.longitude).map(listing => (
            <Marker
              key={listing.listingKey}
              position={[listing.latitude!, listing.longitude!]}
              icon={createCustomIcon(listing.price, selected === listing.listingKey)}
              eventHandlers={{ click: () => setSelected(listing.listingKey) }}
            >
              <Popup maxWidth={240}>
                <div className="font-sans">
                  {listing.primaryImage && (
                    <img src={listing.primaryImage} alt="" className="w-full h-28 object-cover rounded mb-2" />
                  )}
                  <div className="font-bold text-[15px] text-tc mb-0.5">{formatPriceFull(listing.price)}</div>
                  <div className="text-[12px] text-stone mb-1">{listing.address}</div>
                  <div className="text-[11px] text-warm-2 mb-2">{listing.city}, {listing.state}</div>
                  <div className="flex gap-2 text-[11px] text-warm mb-3">
                    {listing.beds && <span>🛏 {listing.beds} bd</span>}
                    {listing.baths && <span>🚿 {listing.baths} ba</span>}
                    {listing.sqft && <span>📐 {listing.sqft.toLocaleString()}</span>}
                  </div>
                  <button
                    onClick={() => navigate(`/listings/${listing.listingKey}`)}
                    className="w-full py-1.5 bg-tc text-white text-[12px] font-bold rounded cursor-pointer border-none hover:bg-tc-2 transition-colors"
                  >
                    View Details →
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* FMLS mini-disclosure on map */}
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur text-[9px] text-warm-2 px-3 py-1.5 rounded-md border border-border max-w-xs z-[400]">
          Listings from FMLS IDX · Bridge Interactive · Not guaranteed accurate · © {new Date().getFullYear()} FMLS
        </div>
      </div>
    </div>
  );
}
