// src/pages/SavedPage.tsx
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useSavedProperties } from '@/store';
import { formatPriceFull, formatDate } from '@/utils';
import { useScrollTop } from '@/hooks';
import { Heart, Trash2, Search } from 'lucide-react';
import PageShell from '@/components/common/PageShell';

export default function SavedPage() {
  useScrollTop();
  const navigate = useNavigate();
  const { saved, remove, clearAll } = useSavedProperties();

  return (
    <PageShell className="pb-0">
      <Helmet>
        <title>Saved Homes | Satish Kurelly Real Estate</title>
        <meta
          name="description"
          content="Your saved properties. Compare favorites, revisit later, and contact Satish to schedule tours."
        />
      </Helmet>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="ds-eyebrow">Your Favorites</div>
          <h1 className="font-serif text-4xl text-stone">Saved Homes</h1>
          <p className="text-warm text-[14px] mt-1">{saved.length} {saved.length === 1 ? 'property' : 'properties'} saved</p>
        </div>
        {saved.length > 0 && (
          <button onClick={() => { if (confirm('Clear all saved homes?')) clearAll(); }}
            className="px-4 py-2 border border-border text-warm text-[13px] rounded-md cursor-pointer hover:border-red-400 hover:text-red-600 transition-all bg-white">
            Clear All
          </button>
        )}
      </div>

      {saved.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-md border border-border">
          <Heart size={48} className="text-warm-3 mx-auto mb-4" />
          <h3 className="font-serif text-2xl text-stone mb-2">No Saved Homes Yet</h3>
          <p className="text-warm text-[15px] mb-6">Click the heart icon on any listing to save it for later.</p>
          <button onClick={() => navigate('/search')}
            className="flex items-center gap-2 px-6 py-3 bg-tc text-white rounded-md font-semibold border-none cursor-pointer hover:bg-tc-2 transition-colors mx-auto">
            <Search size={15} /> Browse Listings
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {saved.map(p => (
            <div key={p.listingKey} className="bg-white rounded-md border border-border overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="h-44 bg-sand-2 relative overflow-hidden cursor-pointer" onClick={() => navigate(`/listings/${p.listingKey}`)}>
                {p.primaryImage ? (
                  <img src={p.primaryImage} alt={p.address} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">🏠</div>
                )}
              </div>
              <div className="p-4">
                <div className="font-serif text-2xl text-stone mb-1">{formatPriceFull(p.price)}</div>
                <div className="text-[13px] text-warm truncate mb-0.5">{p.address}</div>
                <div className="text-[12px] text-warm-2 mb-3">{p.city}, GA</div>
                <div className="flex gap-3 text-[12px] text-warm mb-3">
                  {p.beds && <span>🛏 {p.beds} bd</span>}
                  {p.baths && <span>🚿 {p.baths} ba</span>}
                  {p.sqft && <span>📐 {p.sqft.toLocaleString()}</span>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => navigate(`/listings/${p.listingKey}`)}
                    className="flex-1 py-2 bg-tc text-white text-[12px] font-bold rounded cursor-pointer border-none hover:bg-tc-2 transition-colors">
                    View Details
                  </button>
                  <button onClick={() => remove(p.listingKey)}
                    className="p-2 border border-border text-warm hover:text-red-600 hover:border-red-300 rounded cursor-pointer bg-white transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="text-[10px] text-warm-2 mt-2">Saved {formatDate(p.savedAt)}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {saved.length > 0 && (
        <div className="mt-8 p-5 bg-white rounded-md border border-border shadow-xs text-center">
          <p className="text-warm text-[14px] mb-3">Ready to take the next step on any of these homes?</p>
          <button onClick={() => navigate('/contact')}
            className="px-7 py-3 bg-tc text-white font-bold rounded-md border-none cursor-pointer hover:bg-tc-2 transition-colors">
            📞 Talk to Satish About Your Favorites
          </button>
        </div>
      )}
      <div className="h-8" />
    </PageShell>
  );
}
