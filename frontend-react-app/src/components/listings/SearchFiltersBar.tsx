// src/components/listings/SearchFiltersBar.tsx

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import type { SearchFilters } from '@/types';
import clsx from 'clsx';
import LocationAutocomplete from '@/components/common/LocationAutocomplete';
import { formatPriceFull } from '@/utils';
import { useDebounce } from '@/hooks';

interface Props {
  filters: SearchFilters;
  onSearch: (filters: SearchFilters) => void;
  loading?: boolean;
  mode?: 'sale' | 'sold';
}

const SLIDER_MIN = 0;
const SLIDER_MAX = 3_000_000;
const SLIDER_STEP = 25_000;

function num(v: string | number | undefined, fallback = 0): number {
  const n = typeof v === 'string' ? parseInt(v, 10) : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export default function SearchFiltersBar({ filters, onSearch, loading, mode = 'sale' }: Props) {
  const [local, setLocal] = useState<SearchFilters>(filters);
  const debouncedKeyword = useDebounce(local.keyword ?? '', 500);

  useEffect(() => {
    setLocal(filters);
  }, [filters]);

  useEffect(() => {
    if ((filters.keyword ?? '') === debouncedKeyword) return;
    const next = { ...local, keyword: debouncedKeyword };
    onSearch(next);
    // We intentionally only auto-search by keyword; other filters still use explicit actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword]);

  const set = (key: keyof SearchFilters, value: string | number) =>
    setLocal((prev) => ({ ...prev, [key]: value }));

  const handleSearch = () => onSearch(local);

  const minP = num(local.minPrice, SLIDER_MIN);
  const maxP = local.maxPrice === '' || local.maxPrice === undefined ? SLIDER_MAX : num(local.maxPrice, SLIDER_MAX);

  const inputClass = 'ds-input';
  const labelClass = 'ds-label';

  return (
    <div className="ds-card ds-card-pad shadow-md mb-6">
      {mode === 'sale' && (
        <div className="flex flex-wrap gap-2 mb-4 pb-4 border-b border-border">
          {[
            { value: 'sale', label: 'For Sale' },
            { value: 'rent', label: 'For Rent' },
            { value: 'all', label: 'All Listings' },
          ].map((option) => {
            const active = (local.listingMode || 'sale') === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  const next = { ...local, listingMode: option.value as SearchFilters['listingMode'] };
                  setLocal(next);
                  onSearch(next);
                }}
                className={clsx(
                  'px-4 py-2 rounded-full text-[13px] font-semibold border transition-all',
                  active
                    ? 'bg-tc text-white border-tc shadow-sm'
                    : 'bg-white text-warm border-border hover:border-tc hover:text-tc'
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 items-end">
        <div className="sm:col-span-2 xl:col-span-2">
          <label className={labelClass}>Location</label>
          <LocationAutocomplete
            city={local.city || ''}
            zip={local.zip || ''}
            onChange={({ city, zip }) => setLocal((prev) => ({ ...prev, city, zip }))}
            inputClassName={inputClass}
            disabled={loading}
          />
        </div>

        <div>
          <label className={labelClass}>Keyword</label>
          <input
            type="text"
            value={local.keyword || ''}
            onChange={(e) => set('keyword', e.target.value)}
            placeholder="Address or subdivision"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Type</label>
          <select
            value={local.propertyType || ''}
            onChange={(e) => set('propertyType', e.target.value)}
            className={clsx(
              inputClass,
              'appearance-none cursor-pointer bg-[image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%2710%27%20height%3D%2710%27%20viewBox%3D%270%200%2010%2010%27%3E%3Cpath%20fill%3D%27%23a8a29e%27%20d%3D%27M5%207L1%203h8z%27%2F%3E%3C%2Fsvg%3E")] bg-no-repeat bg-[right_11px_center] pr-8'
            )}
          >
            <option value="">All Types</option>
            <option value="Residential">Residential</option>
            <option value="Condominium">Condo</option>
            <option value="Townhouse">Townhouse</option>
            <option value="Land">Land</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Min beds</label>
          <select
            value={local.beds || ''}
            onChange={(e) => set('beds', e.target.value)}
            className={clsx(inputClass, 'appearance-none cursor-pointer')}
          >
            <option value="">Any</option>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}+
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Min baths</label>
          <select
            value={local.baths || ''}
            onChange={(e) => set('baths', e.target.value)}
            className={clsx(inputClass, 'appearance-none cursor-pointer')}
          >
            <option value="">Any</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}+
              </option>
            ))}
          </select>
        </div>

        <div>
          <button
            type="button"
            onClick={handleSearch}
            disabled={loading}
            className="ds-btn-primary h-11 w-full text-[13px]"
          >
            <Search size={14} />
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>
      </div>

      {/* Price range */}
      {mode === 'sale' && (
        <div className="mt-4 pt-4 border-t border-border">
          <label className={labelClass}>Price range</label>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-stone">
              <span className="font-semibold tabular-nums">
                {minP <= 0 ? 'Any min' : formatPriceFull(minP)}
              </span>
              <span className="text-warm-2">to</span>
              <span className="font-semibold tabular-nums">
                {local.maxPrice === '' || local.maxPrice === undefined
                  ? 'No max'
                  : formatPriceFull(maxP || null)}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <input
                  type="range"
                  min={SLIDER_MIN}
                  max={SLIDER_MAX}
                  step={SLIDER_STEP}
                  value={Math.min(minP, maxP)}
                  disabled={loading}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    set('minPrice', v <= 0 ? '' : v);
                  }}
                  className="w-full accent-tc"
                />
                <div className="text-[10px] text-warm-2 mt-1">Minimum</div>
              </div>
              <div>
                <input
                  type="range"
                  min={SLIDER_MIN}
                  max={SLIDER_MAX}
                  step={SLIDER_STEP}
                  value={Math.max(minP, maxP)}
                  disabled={loading}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    set('maxPrice', v >= SLIDER_MAX ? '' : v);
                  }}
                  className="w-full accent-tc"
                />
                <div className="text-[10px] text-warm-2 mt-1">Maximum (slide right for no max)</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sort row */}
      <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-border">
        <span className="text-[11px] font-semibold text-warm-2 uppercase tracking-wide">Sort</span>
        {(['newest', 'priceAsc', 'priceDesc', 'sqft'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              const next = { ...local, sortBy: s };
              setLocal(next);
              onSearch(next);
            }}
            className={clsx(
              'px-3 py-1.5 rounded text-[12px] font-medium border transition-all',
              local.sortBy === s
                ? 'bg-tc-light text-tc border-tc-border'
                : 'bg-white text-warm border-border hover:border-tc hover:text-tc'
            )}
          >
            {{ newest: 'Newest', priceAsc: 'Price ↑', priceDesc: 'Price ↓', sqft: 'Largest' }[s]}
          </button>
        ))}
      </div>
    </div>
  );
}
