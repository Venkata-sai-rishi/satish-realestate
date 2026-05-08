// src/services/savedService.ts — session-cookie backed favorites (Laravel /api/saved)

import apiClient from './api';
import type { SavedProperty } from '@/types';

type ApiRow = {
  listing_key?: string;
  listing_id?: string | null;
  address?: string | null;
  city?: string | null;
  price?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  sqft?: number | null;
  primary_image_url?: string | null;
  updated_at?: string;
  created_at?: string;
};

function mapRow(row: ApiRow): SavedProperty {
  return {
    listingKey: String(row.listing_key ?? ''),
    address: row.address ?? '',
    city: row.city ?? '',
    price: row.price ?? null,
    beds: row.bedrooms ?? null,
    baths: row.bathrooms != null ? Math.round(Number(row.bathrooms)) : null,
    sqft: row.sqft ?? null,
    primaryImage: row.primary_image_url ?? null,
    savedAt: row.updated_at ?? row.created_at ?? new Date().toISOString(),
  };
}

export const savedService = {
  async fetchAll(): Promise<SavedProperty[]> {
    const { data } = await apiClient.get<{ data: ApiRow[] }>('/saved');
    const rows = data?.data ?? [];
    return rows.filter((r) => r.listing_key).map(mapRow);
  },

  async save(p: SavedProperty): Promise<void> {
    await apiClient.post('/saved', {
      listingKey: p.listingKey,
      listingId: null,
      address: p.address,
      city: p.city,
      price: p.price,
      bedrooms: p.beds,
      bathrooms: p.baths,
      sqft: p.sqft,
      primaryImageUrl: p.primaryImage,
    });
  },

  async remove(listingKey: string): Promise<void> {
    await apiClient.delete(`/saved/${encodeURIComponent(listingKey)}`);
  },
};
