// src/services/mlsService.ts

import apiClient from './api';
import type {
  ListingsResponse, Listing, SearchFilters,
  MapBounds, OpenHouseItem, MarketStats, FmlsCompliance
} from '@/types';

export const mlsService = {

  async getListings(
    filters: SearchFilters = {},
    page = 1,
    perPage = 20
  ): Promise<ListingsResponse> {
    const params = { ...filters, page, perPage };
    // Remove empty string values
    Object.keys(params).forEach(k => {
      if ((params as Record<string,unknown>)[k] === '' || (params as Record<string,unknown>)[k] === undefined) {
        delete (params as Record<string,unknown>)[k];
      }
    });
    const { data } = await apiClient.get('/mls/listings', { params });
    return data;
  },

  async getListing(listingId: string): Promise<{ data: Listing; compliance: FmlsCompliance }> {
    const { data } = await apiClient.get(`/mls/listings/${listingId}`);
    return data;
  },

  async getSoldListings(
    filters: Partial<SearchFilters & { days?: number }> = {},
    page = 1,
    perPage = 20
  ): Promise<ListingsResponse> {
    const params = { ...filters, page, perPage };
    Object.keys(params).forEach(k => {
      if ((params as Record<string,unknown>)[k] === '' || (params as Record<string,unknown>)[k] === undefined) {
        delete (params as Record<string,unknown>)[k];
      }
    });
    const { data } = await apiClient.get('/mls/sold', { params });
    return data;
  },

  async getOpenHouses(
    filters: { city?: string } = {},
    page = 1,
    perPage = 20
  ): Promise<{ data: OpenHouseItem[]; total: number; compliance: FmlsCompliance }> {
    const { data } = await apiClient.get('/mls/openhouses', { params: { ...filters, page, perPage } });
    return data;
  },

  async getNewConstruction(
    filters: SearchFilters = {},
    page = 1,
    perPage = 20
  ): Promise<ListingsResponse> {
    const { data } = await apiClient.get('/mls/newconstruction', { params: { ...filters, page, perPage } });
    return data;
  },

  async getMapListings(
    bounds: MapBounds,
    filters: SearchFilters = {}
  ): Promise<{ data: Listing[]; total: number; compliance: FmlsCompliance }> {
    const { data } = await apiClient.get('/mls/map-search', { params: { ...bounds, ...filters } });
    return data;
  },

  async getFeatured(): Promise<{ data: Listing[]; compliance: FmlsCompliance }> {
    const { data } = await apiClient.get('/mls/featured');
    return data;
  },

  async getMarketStats(city = 'Cumming'): Promise<MarketStats> {
    const { data } = await apiClient.get('/mls/stats', { params: { city } });
    return data;
  },
};
