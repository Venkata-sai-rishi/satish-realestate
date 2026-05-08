// src/pages/NeighborhoodDetailPage.tsx

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { contentService } from '@/services/contentService';
import { mlsService } from '@/services/mlsService';
import ListingCard from '@/components/listings/ListingCard';
import { SkeletonGrid } from '@/components/listings/SkeletonCard';
import PageLoader from '@/components/common/PageLoader';
import { useScrollTop } from '@/hooks';
import type { Neighborhood, Listing } from '@/types';
import { formatPriceFull } from '@/utils';
import { MapPin, ArrowLeft } from 'lucide-react';
import clsx from 'clsx';

export default function NeighborhoodDetailPage() {
  useScrollTop();
  const { slug }   = useParams<{ slug: string }>();
  const navigate   = useNavigate();
  const [n,        setN]        = useState<Neighborhood | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [lLoading, setLLoading] = useState(true);
  const [error,    setError]    = useState(false);

  useEffect(() => {
    if (!slug) return;
    contentService.getNeighborhood(slug)
      .then(data => setN(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!n) return;
    setLLoading(true);
    mlsService.getListings({ city: n.city }, 1, 6)
      .then(res => setListings(res.data))
      .catch(() => {})
      .finally(() => setLLoading(false));
  }, [n]);

  if (loading) return <PageLoader />;
  if (error || !n) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="text-5xl mb-4">📍</div>
        <h2 className="font-serif text-3xl text-stone mb-2">Neighborhood Not Found</h2>
        <button onClick={() => navigate('/neighborhoods')} className="mt-4 px-6 py-3 bg-tc text-white rounded-md font-semibold border-none cursor-pointer">Back to Neighborhoods</button>
      </div>
    );
  }

  return (
    <div className="bg-sand min-h-screen">
      {/* Back */}
      <div className="px-6 py-3 bg-white border-b border-border">
        <button onClick={() => navigate('/neighborhoods')}
          className="flex items-center gap-2 text-[13px] text-warm hover:text-tc transition-colors cursor-pointer bg-none border-none">
          <ArrowLeft size={14} /> All Neighborhoods
        </button>
      </div>

      {/* Hero */}
      <div className="relative h-64 md:h-80 bg-stone overflow-hidden">
        {n.heroImagePath ? (
          <img src={n.heroImagePath} alt={n.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-7xl">🏘️</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-stone/70 to-transparent" />
        <div className="absolute bottom-6 left-8">
          <div className="flex items-center gap-1.5 text-white/70 text-[12px] mb-1"><MapPin size={12} /> {n.city}, GA</div>
          <h1 className="font-serif text-4xl md:text-5xl text-white">{n.name}</h1>
          {n.tagline && <p className="text-white/80 text-[15px] mt-1">{n.tagline}</p>}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Median Home Price', value: n.medianHomePrice ? formatPriceFull(n.medianHomePrice) : '—' },
            { label: 'Avg Days on Mkt',   value: n.avgDaysOnMarket ? `${n.avgDaysOnMarket}d` : '—' },
            { label: 'Price Trend',       value: n.priceTrendPct !== null ? `${n.priceTrendPct >= 0 ? '+' : ''}${n.priceTrendPct}%` : '—', color: n.priceTrendPct != null && n.priceTrendPct >= 0 ? 'text-green-600' : 'text-red-600' },
            { label: 'School Rating',     value: n.schoolRating || '—' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-md border border-border p-4 text-center shadow-xs">
              <div className={clsx('font-serif text-2xl mb-0.5', s.color || 'text-stone')}>{s.value}</div>
              <div className="text-[11px] text-warm-2">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Description */}
        {n.description && (
          <div className="bg-white rounded-md border border-border p-6 shadow-xs">
            <h2 className="font-serif text-2xl text-stone mb-3">About {n.name}</h2>
            <p className="text-[15px] text-stone leading-relaxed">{n.description}</p>
          </div>
        )}

        {/* Highlights & Amenities */}
        {(n.highlights?.length > 0 || n.amenities?.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {n.highlights?.length > 0 && (
              <div className="bg-white rounded-md border border-border p-5 shadow-xs">
                <h3 className="font-serif text-xl text-stone mb-3">Highlights</h3>
                <ul className="space-y-2">
                  {n.highlights.map((h, i) => (
                    <li key={i} className="flex items-center gap-2 text-[14px] text-stone">
                      <span className="text-tc font-bold">✓</span> {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {n.amenities?.length > 0 && (
              <div className="bg-white rounded-md border border-border p-5 shadow-xs">
                <h3 className="font-serif text-xl text-stone mb-3">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {n.amenities.map((a, i) => (
                    <span key={i} className="px-3 py-1.5 bg-sand border border-border rounded-full text-[13px] text-stone">{a}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Active Listings */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl text-stone">Active Listings in {n.city}</h2>
            <button onClick={() => navigate(`/search?city=${encodeURIComponent(n.city)}`)}
              className="text-[13px] text-tc font-semibold hover:underline cursor-pointer bg-none border-none">
              View All →
            </button>
          </div>
          {lLoading ? <SkeletonGrid count={6} /> : listings.length === 0 ? (
            <p className="text-warm text-[14px]">No active listings at this time.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.map(l => <ListingCard key={l.listingKey} listing={l} />)}
            </div>
          )}
        </section>

        {/* CTA */}
        <div className="bg-gradient-to-br from-stone to-stone-2 rounded-xl p-8 text-center">
          <h3 className="font-serif text-3xl text-white mb-2">Interested in {n.name}?</h3>
          <p className="text-white/70 text-[14px] mb-6">Satish knows this area inside and out. Get personalized guidance.</p>
          <button onClick={() => navigate('/contact')}
            className="px-7 py-3 bg-tc text-white font-bold rounded-md border-none cursor-pointer hover:bg-tc-2 transition-colors shadow-lg">
            Talk to Satish About {n.name}
          </button>
        </div>
      </div>
    </div>
  );
}
