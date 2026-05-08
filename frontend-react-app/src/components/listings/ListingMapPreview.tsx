// src/components/listings/ListingMapPreview.tsx — single-property map (Leaflet)

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatPriceFull } from '@/utils';
import type { Listing } from '@/types';

delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface Props {
  listing: Listing;
  className?: string;
}

export default function ListingMapPreview({ listing, className = '' }: Props) {
  const lat = listing.latitude;
  const lng = listing.longitude;
  if (lat == null || lng == null) return null;

  const position: [number, number] = [lat, lng];

  return (
    <div className={`rounded-lg border border-border overflow-hidden bg-sand-2 ${className}`}>
      <div className="h-[260px] md:h-[300px] w-full [&_.leaflet-container]:h-full [&_.leaflet-container]:w-full [&_.leaflet-container]:z-0">
        <MapContainer
          center={position}
          zoom={15}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={position}>
            <Popup>
              <div className="text-[13px] font-sans text-stone min-w-[160px]">
                <div className="font-semibold">{formatPriceFull(listing.price)}</div>
                <div className="text-warm text-[12px] mt-0.5">{listing.fullAddress}</div>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>
      <p className="text-[10px] text-warm-2 px-3 py-2 border-t border-border bg-white">
        Map is approximate. Verify location before visiting.
      </p>
    </div>
  );
}
