// src/pages/NewConstructionPage.tsx

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { mlsService } from '@/services/mlsService';
import { contentService } from '@/services/contentService';
import ListingCard from '@/components/listings/ListingCard';
import Pagination from '@/components/common/Pagination';
import { SkeletonGrid } from '@/components/listings/SkeletonCard';
import { useScrollTop } from '@/hooks';
import type { Listing, BuilderCommunity } from '@/types';
import { formatPriceFull } from '@/utils';
import { ArrowRight } from 'lucide-react';

export default function NewConstructionPage() {
  useScrollTop();
  const navigate   = useNavigate();
  const [listings,     setListings]     = useState<Listing[]>([]);
  const [communities,  setCommunities]  = useState<BuilderCommunity[]>([]);
  const [total,        setTotal]        = useState(0);
  const [totalPages,   setTotalPages]   = useState(1);
  const [page,         setPage]         = useState(1);
  const [loading,      setLoading]      = useState(true);
  const [city,         setCity]         = useState('Cumming');

  const CITIES = ['Cumming','Alpharetta','Canton','Woodstock','Johns Creek','Milton'];

  const load = useCallback(async (c: string, p: number) => {
    setLoading(true);
    try {
      const [lRes, cRes] = await Promise.all([
        mlsService.getNewConstruction({ city: c }, p, 18),
        contentService.getCommunities({ city: c }),
      ]);
      setListings(lRes.data);
      setTotal(lRes.total);
      setTotalPages(lRes.totalPages);
      setCommunities(cRes.slice(0, 6));
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(city, page); }, [city, page, load]);

  const STATUS_BADGE: Record<string,string> = {
    selling:     'bg-green-100 text-green-700',
    coming_soon: 'bg-blue-100 text-blue-700',
    limited:     'bg-amber-100 text-amber-700',
    sold_out:    'bg-gray-100 text-gray-500',
  };

  return (
    <div className="p-7 pb-0">
      <div className="mb-6">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">FMLS · New Builds</div>
        <h1 className="font-serif text-4xl text-stone mb-2">New Construction</h1>
        <p className="text-warm text-[15px]">Newly built and under-construction homes across North Atlanta — live from FMLS.</p>
      </div>

      {/* City filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CITIES.map(c => (
          <button key={c} onClick={() => { setCity(c); setPage(1); }}
            className={`px-4 py-2 rounded-full text-[13px] font-semibold border cursor-pointer transition-all ${city === c ? 'bg-tc text-white border-tc' : 'border-border text-warm hover:border-tc hover:text-tc bg-white'}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Builder Communities from CMS */}
      {communities.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl text-stone">Featured Builder Communities</h2>
            <button onClick={() => navigate('/neighborhoods')}
              className="flex items-center gap-1 text-[13px] text-tc font-semibold cursor-pointer bg-none border-none hover:underline">
              Explore All <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {communities.map(c => (
              <div key={c.id} className="bg-white rounded-md border border-border overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
                onClick={() => navigate(`/neighborhoods/${c.slug}`)}>
                <div className="h-36 bg-sand-2 relative overflow-hidden">
                  {c.heroImage ? (
                    <img src={c.heroImage} alt={c.communityName} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">🏗️</div>
                  )}
                  <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${STATUS_BADGE[c.status] || 'bg-gray-100 text-gray-600'}`}>
                    {c.status.replace(/_/g,' ')}
                  </span>
                </div>
                <div className="p-4">
                  <div className="font-semibold text-stone text-[15px]">{c.communityName}</div>
                  <div className="text-[12px] text-warm-2 mb-2">by {c.builderName} · {c.city}</div>
                  {(c.priceFrom || c.priceTo) && (
                    <div className="text-[13px] font-semibold text-tc">
                      {c.priceFrom ? `From ${formatPriceFull(c.priceFrom)}` : ''}
                      {c.priceFrom && c.priceTo ? ' – ' : ''}
                      {c.priceTo ? formatPriceFull(c.priceTo) : ''}
                    </div>
                  )}
                  <div className="flex gap-3 mt-2 text-[12px] text-warm">
                    {c.bedsMin && <span>🛏 {c.bedsMin}{c.bedsMax && c.bedsMax !== c.bedsMin ? `–${c.bedsMax}` : ''} bd</span>}
                    {c.homesAvailable && <span>🏠 {c.homesAvailable} available</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Live MLS New Construction */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-2xl text-stone">
            New Homes in {city}
            <span className="text-[14px] text-warm font-sans ml-2">({total.toLocaleString()} listings)</span>
          </h2>
        </div>

        {loading ? <SkeletonGrid count={9} /> : listings.length === 0 ? (
          <div className="text-center py-14 bg-white rounded-md border border-border">
            <div className="text-5xl mb-3">🏗️</div>
            <h3 className="font-serif text-2xl text-stone mb-2">No New Construction Found</h3>
            <p className="text-warm">Try a nearby city or browse all listings.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.map(l => <ListingCard key={l.listingKey} listing={l} />)}
            </div>
            <Pagination page={page} totalPages={totalPages} total={total} perPage={18} onChange={setPage} />
          </>
        )}
      </section>

      <div className="h-8" />
    </div>
  );
}
