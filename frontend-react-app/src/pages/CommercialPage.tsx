import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import PageShell from '@/components/common/PageShell';
import { commercialService, type CommercialListing, type CommercialSearchFilters } from '@/services/commercialService';

const PROPERTY_TYPES = ['all', 'office', 'retail', 'industrial', 'multifamily'];

const defaultFilters: CommercialSearchFilters = {
  city: 'Atlanta Metro',
  listingType: 'all',
  propertyType: 'all',
  minPrice: '',
  maxPrice: '',
  keyword: '',
};

function money(value?: number) {
  if (!value) return 'Price on request';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

export default function CommercialPage() {
  const [filters, setFilters] = useState<CommercialSearchFilters>(defaultFilters);
  const [rows, setRows] = useState<CommercialListing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runSearch = async (next: CommercialSearchFilters) => {
    try {
      setLoading(true);
      setError('');
      const data = await commercialService.search(next);
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load commercial listings.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runSearch(defaultFilters);
  }, []);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runSearch(filters);
  };

  return (
    <PageShell>
      <Helmet>
        <title>Commercial Real Estate | Satish Kurelly</title>
        <meta
          name="description"
          content="Search commercial properties including office, retail, industrial, and multifamily listings in Georgia."
        />
      </Helmet>

      <section className="mb-6">
        <h1 className="ds-h1 text-[34px] mb-2">Commercial Real Estate</h1>
        <p className="text-warm text-[14px] max-w-3xl">
          Search office, retail, industrial, and multifamily opportunities. Apply filters and contact Satish for tours,
          underwriting guidance, and negotiation support.
        </p>
      </section>

      <form onSubmit={onSubmit} className="ds-card ds-card-pad mb-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3">
        <input
          className="ds-input"
          value={filters.city}
          onChange={(e) => setFilters((s) => ({ ...s, city: e.target.value }))}
          placeholder="City (e.g. Atlanta Metro)"
        />
        <select
          className="ds-input"
          value={filters.listingType}
          onChange={(e) => setFilters((s) => ({ ...s, listingType: e.target.value as CommercialSearchFilters['listingType'] }))}
        >
          <option value="all">All Listings</option>
          <option value="sale">For Sale</option>
          <option value="lease">For Lease</option>
        </select>
        <select
          className="ds-input"
          value={filters.propertyType}
          onChange={(e) => setFilters((s) => ({ ...s, propertyType: e.target.value }))}
        >
          {PROPERTY_TYPES.map((kind) => (
            <option key={kind} value={kind}>
              {kind === 'all' ? 'All Property Types' : kind[0].toUpperCase() + kind.slice(1)}
            </option>
          ))}
        </select>
        <input
          className="ds-input"
          value={filters.minPrice}
          onChange={(e) => setFilters((s) => ({ ...s, minPrice: e.target.value }))}
          placeholder="Min price"
        />
        <input
          className="ds-input"
          value={filters.maxPrice}
          onChange={(e) => setFilters((s) => ({ ...s, maxPrice: e.target.value }))}
          placeholder="Max price"
        />
        <input
          className="ds-input"
          value={filters.keyword}
          onChange={(e) => setFilters((s) => ({ ...s, keyword: e.target.value }))}
          placeholder="Keyword"
        />
        <button type="submit" className="ds-btn-primary xl:col-span-6 justify-center">
          Search Commercial Listings
        </button>
      </form>

      {!commercialService.hasLiveApi && (
        <div className="mb-5 p-3 rounded-md border border-amber-200 bg-amber-50 text-[13px] text-amber-800">
          Live commercial API is disabled. Set <code>VITE_RENTCAST_API_KEY</code> in your frontend env file to enable live data.
        </div>
      )}

      {loading && <div className="ds-card ds-card-pad text-warm">Loading commercial listings...</div>}
      {error && <div className="ds-card ds-card-pad text-red-700 border border-red-200 bg-red-50">{error}</div>}

      {!loading && !error && (
        <>
          <p className="text-[13px] text-warm mb-4">
            <strong className="text-stone">{rows.length}</strong> commercial listings found
          </p>
          {rows.length === 0 ? (
            <div className="ds-card ds-card-pad text-warm">No matching commercial listings found. Try broader filters.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {rows.map((item) => (
                <article key={item.id} className="ds-card overflow-hidden">
                  <div className="h-44 bg-sand-2">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.address} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🏢</div>
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="text-[22px] font-serif text-stone">{money(item.price)}</div>
                    <div className="text-[14px] font-semibold text-stone">{item.address}</div>
                    <div className="text-[12px] text-warm">
                      {item.city}
                      {item.state ? `, ${item.state}` : ''} {item.zip ?? ''}
                    </div>
                    <div className="text-[12px] text-warm flex gap-3">
                      <span>{item.propertyType ?? 'Commercial'}</span>
                      <span>{item.sqft ? `${item.sqft.toLocaleString()} sqft` : 'sqft n/a'}</span>
                      <span>{item.listingType === 'lease' ? 'Lease' : 'Sale'}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </PageShell>
  );
}

