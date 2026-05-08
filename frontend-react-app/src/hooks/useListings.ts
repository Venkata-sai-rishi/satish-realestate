// src/hooks/useListings.ts
import { useState, useEffect, useCallback } from 'react';
import { mlsService } from '@/services/mlsService';
import type { Listing, SearchFilters, FmlsCompliance } from '@/types';

export function useListings(initialFilters: SearchFilters = {}, initialPage = 1) {
  const [listings,   setListings]   = useState<Listing[]>([]);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page,       setPage]       = useState(initialPage);
  const [filters,    setFilters]    = useState<SearchFilters>(initialFilters);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [compliance, setCompliance] = useState<FmlsCompliance | null>(null);
  const [hasMore,    setHasMore]    = useState(false);

  const fetch = useCallback(async (f: SearchFilters, p: number, append = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await mlsService.getListings(f, p, 20);
      setListings((prev) => (append ? [...prev, ...res.data] : res.data));
      setTotal(res.total);
      setTotalPages(res.totalPages);
      setCompliance(res.compliance);
      setHasMore(p < res.totalPages);
    } catch (e) {
      setError('Unable to load listings. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    void fetch(filters, 1, false);
  }, [filters, fetch]);

  const search = useCallback((newFilters: SearchFilters) => {
    setFilters(newFilters);
    setPage(1);
  }, []);

  const refetch = useCallback(() => {
    void fetch(filters, page, false);
  }, [fetch, filters, page]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loading) return;
    const nextPage = page + 1;
    setPage(nextPage);
    await fetch(filters, nextPage, true);
  }, [hasMore, loading, page, fetch, filters]);

  return { listings, total, totalPages, page, setPage, filters, search, loading, error, compliance, refetch, loadMore, hasMore };
}
