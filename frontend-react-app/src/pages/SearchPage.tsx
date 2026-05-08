// src/pages/SearchPage.tsx

import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useListings } from '@/hooks/useListings';
import SearchFiltersBar from '@/components/listings/SearchFiltersBar';
import ListingCard from '@/components/listings/ListingCard';
import PageShell from '@/components/common/PageShell';
import { SkeletonGrid } from '@/components/listings/SkeletonCard';
import { useScrollTop } from '@/hooks';
import { AlertCircle, RefreshCw } from 'lucide-react';
import type { SearchFilters } from '@/types';
import { trackEvent } from '@/utils/analytics';
import toast from 'react-hot-toast';

const SORTS: NonNullable<SearchFilters['sortBy']>[] = ['newest', 'priceAsc', 'priceDesc', 'sqft'];

export default function SearchPage() {
  useScrollTop();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialFilters = useMemo((): SearchFilters => {
    const sortRaw = searchParams.get('sort');
    const sortBy = SORTS.includes(sortRaw as NonNullable<SearchFilters['sortBy']>)
      ? (sortRaw as SearchFilters['sortBy'])
      : 'newest';
    return {
      city: searchParams.get('city') || 'Cumming',
      zip: searchParams.get('zip') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      beds: searchParams.get('beds') || '',
      baths: searchParams.get('baths') || '',
      propertyType: searchParams.get('type') || '',
      listingMode: (searchParams.get('mode') as SearchFilters['listingMode']) || 'sale',
      keyword: searchParams.get('q') || '',
      sortBy,
    };
  }, [searchParams]);

  const { listings, total, page, filters, search, loading, error, refetch, loadMore, hasMore } =
    useListings(initialFilters);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (filters.city) params.city = filters.city;
    if (filters.zip) params.zip = String(filters.zip);
    if (filters.minPrice) params.minPrice = String(filters.minPrice);
    if (filters.maxPrice) params.maxPrice = String(filters.maxPrice);
    if (filters.beds) params.beds = String(filters.beds);
    if (filters.baths) params.baths = String(filters.baths);
    if (filters.propertyType) params.type = filters.propertyType;
    if (filters.listingMode && filters.listingMode !== 'sale') params.mode = filters.listingMode;
    if (filters.keyword) params.q = filters.keyword;
    if (filters.sortBy && filters.sortBy !== 'newest') params.sort = filters.sortBy;
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  const onSearch = (f: SearchFilters) => {
    search(f);
    trackEvent('search_listings', {
      has_zip: Boolean(f.zip),
      has_type: Boolean(f.propertyType),
    });
  };

  return (
    <PageShell className="pb-0">
      <Helmet>
        <title>Search Listings | Satish Kurelly Real Estate</title>
        <meta
          name="description"
          content="Browse and filter live property listings by city, price, beds, and type. Save favorites and view full property details."
        />
        <link rel="canonical" href={`${window.location.origin}/search`} />
      </Helmet>
      <SearchFiltersBar filters={filters} onSearch={onSearch} loading={loading} />

      {error && (
        <div className="flex flex-wrap items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-md mb-5 text-red-700">
          <AlertCircle size={17} />
          <span className="text-[14px] flex-1">{error}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="ds-btn-secondary py-2 px-4 text-[13px] gap-2"
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={9} />
      ) : listings.length === 0 ? (
        <div className="text-center py-16 ds-card ds-card-pad">
          <div className="text-5xl mb-4">🏠</div>
          <h3 className="ds-h1 text-2xl mb-2">No Listings Found</h3>
          <p className="text-warm text-[15px]">Try adjusting your search filters or broadening your area.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-[13px] text-warm">
              <strong className="text-stone">{total.toLocaleString()}</strong> active listings
              {filters.city && (
                <>
                  {' '}
                  in <strong className="text-stone">{filters.city}</strong>
                </>
              )}
              {filters.zip && (
                <>
                  {' '}
                  (ZIP <strong className="text-stone">{filters.zip}</strong>)
                </>
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
            {listings.map((listing) => (
              <ListingCard key={listing.listingKey} listing={listing} />
            ))}
          </div>

          <div className="flex items-center justify-between mt-6">
            <p className="text-[12px] text-warm-2">
              Page {page}
            </p>
            {hasMore && (
              <button
                type="button"
                onClick={() => void loadMore()}
                disabled={loading}
                className="ds-btn-secondary py-2 px-4 text-[13px]"
              >
                {loading ? 'Loading...' : 'Load more listings'}
              </button>
            )}
          </div>
        </>
      )}

      <div className="h-8" />
    </PageShell>
  );
}
