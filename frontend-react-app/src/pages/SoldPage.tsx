// src/pages/SoldPage.tsx

import { useState, useEffect, useCallback } from 'react';
import { mlsService } from '@/services/mlsService';
import ListingCard from '@/components/listings/ListingCard';
import Pagination from '@/components/common/Pagination';
import { SkeletonGrid } from '@/components/listings/SkeletonCard';
import { useScrollTop } from '@/hooks';
import type { Listing } from '@/types';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { formatPriceFull } from '@/utils';

const CITIES = ['Cumming','Alpharetta','Roswell','Johns Creek','Milton','Canton','Woodstock','Suwanee'];
const PROPERTY_TYPES = ['Residential', 'Condominium', 'Townhouse', 'Land'];
const MAX_PRICES = [300000, 500000, 700000, 1000000, 1500000, 2500000];

export default function SoldPage() {
  useScrollTop();
  const [listings,   setListings]   = useState<Listing[]>([]);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page,       setPage]       = useState(1);
  const [loading,    setLoading]    = useState(true);
  const [city,       setCity]       = useState('Cumming');
  const [days,       setDays]       = useState(90);
  const [propertyType, setPropertyType] = useState('');
  const [beds,       setBeds]       = useState('');
  const [maxPrice,   setMaxPrice]   = useState('');

  const load = useCallback(async (
    c: string,
    d: number,
    p: number,
    type: string,
    minBeds: string,
    priceCeiling: string
  ) => {
    setLoading(true);
    try {
      const res = await mlsService.getSoldListings({
        city: c,
        days: d,
        propertyType: type,
        beds: minBeds,
        maxPrice: priceCeiling,
      }, p, 18);
      setListings(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch {
      setListings([]);
      toast.error('Unable to load sold listings. Please adjust filters or try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(city, days, page, propertyType, beds, maxPrice);
  }, [city, days, page, propertyType, beds, maxPrice, load]);

  const resetFilters = () => {
    setCity('Cumming');
    setDays(90);
    setPropertyType('');
    setBeds('');
    setMaxPrice('');
    setPage(1);
  };

  return (
    <div className="p-7 pb-0">
      <div className="mb-6">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Closed Sales · Live FMLS</div>
        <h1 className="font-serif text-4xl text-stone mb-3">Recently Sold Homes</h1>
        <p className="text-warm text-[15px]">See what homes are actually selling for in your area — real closed transaction data from FMLS.</p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_auto] gap-4 mb-6 p-4 bg-white rounded-md border border-border">
        <div>
          <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 block mb-1">City</span>
          <div className="flex gap-2 flex-wrap">
            {CITIES.map(c => (
              <button key={c} onClick={() => { setCity(c); setPage(1); }}
                className={clsx('px-3 py-1.5 rounded-full text-[12px] font-medium border cursor-pointer transition-all',
                  city === c ? 'bg-tc text-white border-tc' : 'border-border text-warm hover:border-tc hover:text-tc bg-white')}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 block mb-1">Time Period</span>
          <div className="flex gap-2">
            {[30,60,90,180].map(d => (
              <button key={d} onClick={() => { setDays(d); setPage(1); }}
                className={clsx('px-3 py-1.5 rounded-md text-[12px] font-medium border cursor-pointer transition-all',
                  days === d ? 'bg-tc text-white border-tc' : 'border-border text-stone hover:border-tc bg-white')}>
                {d}d
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-2 grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-border">
          <label>
            <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 block mb-1">Property Type</span>
            <select
              value={propertyType}
              onChange={(e) => { setPropertyType(e.target.value); setPage(1); }}
              className="ds-input"
            >
              <option value="">All Types</option>
              {PROPERTY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>

          <label>
            <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 block mb-1">Min Beds</span>
            <select
              value={beds}
              onChange={(e) => { setBeds(e.target.value); setPage(1); }}
              className="ds-input"
            >
              <option value="">Any</option>
              {[1,2,3,4,5,6].map((n) => <option key={n} value={n}>{n}+</option>)}
            </select>
          </label>

          <label>
            <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 block mb-1">Max Sold Price</span>
            <select
              value={maxPrice}
              onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
              className="ds-input"
            >
              <option value="">Any</option>
              {MAX_PRICES.map((price) => <option key={price} value={price}>{formatPriceFull(price)}</option>)}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              className="ds-btn-secondary h-11 w-full text-[13px]"
            >
              Reset filters
            </button>
          </div>
        </div>
      </div>

      {loading ? <SkeletonGrid count={9} /> : listings.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-md border border-border">
          <div className="text-5xl mb-3">📋</div>
          <h3 className="font-serif text-2xl text-stone mb-2">No Sold Listings Found</h3>
          <p className="text-warm">Try a different city or time period.</p>
        </div>
      ) : (
        <>
          <p className="text-[13px] text-warm mb-4">
            <strong className="text-stone">{total.toLocaleString()}</strong> homes sold in <strong className="text-stone">{city}</strong> in the last {days} days
            {propertyType && <> · <strong className="text-stone">{propertyType}</strong></>}
            {beds && <> · <strong className="text-stone">{beds}+</strong> beds</>}
            {maxPrice && <> · under <strong className="text-stone">{formatPriceFull(Number(maxPrice))}</strong></>}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map(l => <ListingCard key={l.listingKey} listing={l} variant="sold" />)}
          </div>
          <Pagination page={page} totalPages={totalPages} total={total} perPage={18} onChange={setPage} />
        </>
      )}

      <div className="h-8" />
    </div>
  );
}
