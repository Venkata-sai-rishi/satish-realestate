// src/pages/NeighborhoodsPage.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contentService } from '@/services/contentService';
import { useScrollTop } from '@/hooks';
import { formatPriceFull } from '@/utils';
import type { Neighborhood } from '@/types';
import { TrendingUp, MapPin, Loader2 } from 'lucide-react';
import clsx from 'clsx';

export default function NeighborhoodsPage() {
  useScrollTop();
  const navigate = useNavigate();
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    contentService.getNeighborhoods()
      .then(data => setNeighborhoods(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={28} className="animate-spin text-tc" />
    </div>
  );

  return (
    <div className="p-7 pb-0">
      <div className="mb-8">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Georgia Living</div>
        <h1 className="font-serif text-4xl text-stone mb-2">Neighborhoods</h1>
        <p className="text-warm text-[15px]">Explore the communities that make North Georgia real estate so desirable — from school ratings to market trends.</p>
      </div>

      {neighborhoods.length === 0 ? (
        // Placeholder cards when no CMS data yet
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {['Cumming / Forsyth County','Alpharetta','Roswell','Johns Creek','Milton','Canton'].map(name => (
            <div key={name} className="bg-white rounded-md border border-border p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
              onClick={() => navigate('/search?city=' + encodeURIComponent(name.split('/')[0].trim()))}>
              <div className="w-12 h-12 bg-tc-light rounded-xl flex items-center justify-center text-2xl mb-4">📍</div>
              <h3 className="font-serif text-xl text-stone mb-1">{name}</h3>
              <p className="text-[13px] text-warm mb-4">Explore homes and market data in this sought-after North Atlanta area.</p>
              <button className="text-tc text-[13px] font-semibold hover:underline cursor-pointer bg-none border-none">
                View Listings →
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {neighborhoods.map(n => (
            <div key={n.id}
              className="bg-white rounded-md border border-border overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
              onClick={() => navigate(`/neighborhoods/${n.slug}`)}>
              <div className="h-44 bg-sand-2 relative overflow-hidden">
                {n.heroImagePath ? (
                  <img src={n.heroImagePath} alt={n.name} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl">🏘️</div>
                )}
                {n.isFeatured && (
                  <span className="absolute top-3 left-3 bg-tc text-white text-[10px] font-bold px-2.5 py-1 rounded-full">Featured</span>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-1 text-[11px] text-warm-2 mb-1">
                  <MapPin size={10} /> {n.city}, GA
                </div>
                <h3 className="font-serif text-xl text-stone mb-1">{n.name}</h3>
                {n.tagline && <p className="text-[13px] text-warm mb-3 line-clamp-2">{n.tagline}</p>}

                <div className="grid grid-cols-3 gap-2 mb-4">
                  {n.medianHomePrice && (
                    <div className="text-center p-2 bg-sand rounded">
                      <div className="font-bold text-stone text-[13px]">{formatPriceFull(n.medianHomePrice)}</div>
                      <div className="text-[10px] text-warm-2">Median</div>
                    </div>
                  )}
                  {n.priceTrendPct !== null && (
                    <div className="text-center p-2 bg-sand rounded">
                      <div className={clsx('font-bold text-[13px]', n.priceTrendPct >= 0 ? 'text-green-600' : 'text-red-600')}>
                        {n.priceTrendPct >= 0 ? '+' : ''}{n.priceTrendPct}%
                      </div>
                      <div className="text-[10px] text-warm-2">YoY</div>
                    </div>
                  )}
                  {n.schoolRating && (
                    <div className="text-center p-2 bg-sand rounded">
                      <div className="font-bold text-stone text-[13px]">{n.schoolRating}</div>
                      <div className="text-[10px] text-warm-2">Schools</div>
                    </div>
                  )}
                </div>

                <button className="w-full py-2 bg-tc-light text-tc text-[13px] font-semibold rounded cursor-pointer border-none hover:bg-tc hover:text-white transition-all">
                  Explore {n.name} →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="h-8" />
    </div>
  );
}
