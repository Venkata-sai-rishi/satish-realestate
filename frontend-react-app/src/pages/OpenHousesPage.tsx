// src/pages/OpenHousesPage.tsx

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { mlsService } from '@/services/mlsService';
import { formatDate, formatPriceFull } from '@/utils';
import { useScrollTop } from '@/hooks';
import type { OpenHouseItem } from '@/types';
import { Calendar, Clock, MapPin, Loader2, BedDouble, Bath } from 'lucide-react';
import toast from 'react-hot-toast';

const CITIES = ['Cumming','Alpharetta','Roswell','Johns Creek','Milton','Canton','Woodstock'];

export default function OpenHousesPage() {
  useScrollTop();
  const navigate = useNavigate();
  const [items,      setItems]      = useState<OpenHouseItem[]>([]);
  const [total,      setTotal]      = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [city,       setCity]       = useState('');

  const load = useCallback(async (c: string) => {
    setLoading(true);
    try {
      const res = await mlsService.getOpenHouses({ city: c || undefined }, 1, 30);
      setItems(res.data);
      setTotal(res.total);
    } catch {
      setItems([]);
      toast.error('Unable to load open houses right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(city); }, [city, load]);

  const formatTime = (t: string | null) => {
    if (!t) return '';
    try {
      return new Date(`2000-01-01T${t}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    } catch { return t; }
  };

  return (
    <div className="p-7 pb-0">
      <div className="mb-6">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">This Week · Live FMLS</div>
        <h1 className="font-serif text-4xl text-stone mb-2">Open Houses</h1>
        <p className="text-warm text-[15px]">Tour homes without an appointment. Updated daily from FMLS.</p>
      </div>

      {/* City filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setCity('')}
          className={`px-4 py-2 rounded-full text-[13px] font-semibold border cursor-pointer transition-all ${!city ? 'bg-tc text-white border-tc' : 'border-border text-warm hover:border-tc hover:text-tc bg-white'}`}>
          All Areas
        </button>
        {CITIES.map(c => (
          <button key={c} onClick={() => setCity(c)}
            className={`px-4 py-2 rounded-full text-[13px] font-semibold border cursor-pointer transition-all ${city === c ? 'bg-tc text-white border-tc' : 'border-border text-warm hover:border-tc hover:text-tc bg-white'}`}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 size={28} className="animate-spin text-tc" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-md border border-border">
          <div className="text-5xl mb-4">🏡</div>
          <h3 className="font-serif text-2xl text-stone mb-2">No Open Houses This Week</h3>
          <p className="text-warm text-[15px] mb-6">Check back soon or browse all active listings.</p>
          <button onClick={() => navigate('/search')}
            className="px-6 py-3 bg-tc text-white rounded-md font-semibold cursor-pointer border-none hover:bg-tc-2 transition-colors">
            Browse Listings
          </button>
        </div>
      ) : (
        <>
          <p className="text-[13px] text-warm mb-4">
            <strong className="text-stone">{total}</strong> open houses{city && <> in <strong className="text-stone">{city}</strong></>}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((oh, idx) => {
              const l = oh.listing;
              const img = l?.primaryImage || oh.primaryImage;
              const address = l?.address || oh.address || '—';
              const cityName = l?.city || oh.city || '';
              const price = l?.price || oh.listPrice;
              const beds = l?.beds || oh.beds;
              const baths = l?.baths || oh.baths;
              const listingKey = l?.listingKey || oh.listingKey;

              return (
                <div key={oh.openHouseKey || idx}
                  className="bg-white rounded-md border border-border overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
                  onClick={() => listingKey && navigate(`/listings/${listingKey}`)}>

                  {/* Image */}
                  <div className="relative h-44 bg-sand-2 overflow-hidden">
                    {img ? (
                      <img src={img} alt={address} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🏡</div>
                    )}
                    {/* Open House banner */}
                    <div className="absolute top-0 left-0 right-0 bg-tc text-white text-center py-1.5 text-[11px] font-bold tracking-[1.5px] uppercase">
                      🚪 Open House
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    {/* Date / Time */}
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex items-center gap-1.5 text-tc font-semibold text-[13px]">
                        <Calendar size={13} />
                        {oh.openHouseDate ? formatDate(oh.openHouseDate) : 'TBD'}
                      </div>
                      {(oh.startTime || oh.endTime) && (
                        <div className="flex items-center gap-1 text-warm text-[12px]">
                          <Clock size={12} />
                          {formatTime(oh.startTime)}{oh.endTime && ` – ${formatTime(oh.endTime)}`}
                        </div>
                      )}
                    </div>

                    {/* Price */}
                    <div className="font-serif text-2xl text-stone mb-1">{formatPriceFull(price)}</div>

                    {/* Address */}
                    <div className="flex items-center gap-1 text-[12px] text-warm mb-1">
                      <MapPin size={11} className="text-tc flex-shrink-0" />
                      <span className="truncate">{address}</span>
                    </div>
                    {cityName && <div className="text-[11px] text-warm-2 mb-3">{cityName}, GA</div>}

                    {/* Specs */}
                    <div className="flex items-center gap-3 text-[12px] text-warm pt-3 border-t border-border">
                      {beds != null && (
                        <span className="flex items-center gap-1">
                          <BedDouble size={12} /> <strong className="text-stone">{beds}</strong> bd
                        </span>
                      )}
                      {baths != null && (
                        <span className="flex items-center gap-1">
                          <Bath size={12} /> <strong className="text-stone">{baths}</strong> ba
                        </span>
                      )}
                      {oh.type && oh.type !== 'Public' && (
                        <span className="ml-auto text-[10px] bg-sand-2 px-2 py-0.5 rounded text-warm-2">{oh.type}</span>
                      )}
                    </div>

                    {oh.remarks && (
                      <p className="text-[11px] text-warm-2 mt-2 line-clamp-2">{oh.remarks}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="h-8" />
    </div>
  );
}
