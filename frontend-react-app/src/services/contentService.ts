// src/services/contentService.ts

import apiClient from './api';
import type { Neighborhood, School, BuilderCommunity, BlogPost, MarketReport, Testimonial } from '@/types';

export const contentService = {
  async getNeighborhoods(): Promise<Neighborhood[]> {
    const { data } = await apiClient.get('/neighborhoods');
    return data.data || data;
  },
  async getNeighborhood(slug: string): Promise<Neighborhood> {
    const { data } = await apiClient.get(`/neighborhoods/${slug}`);
    return data.data || data;
  },
  async getSchools(params?: { county?: string; type?: string }): Promise<School[]> {
    const { data } = await apiClient.get('/schools', { params });
    return data.data || data;
  },
  async getCommunities(params?: { city?: string; status?: string }): Promise<BuilderCommunity[]> {
    const { data } = await apiClient.get('/communities', { params });
    return data.data || data;
  },
  async getBlogPosts(params?: { category?: string; page?: number }): Promise<{ data: BlogPost[]; total: number }> {
    const { data } = await apiClient.get('/blog', { params });
    return data;
  },
  async getBlogPost(slug: string): Promise<BlogPost> {
    const { data } = await apiClient.get(`/blog/${slug}`);
    return data.data || data;
  },
  async getMarketReports(): Promise<MarketReport[]> {
    const { data } = await apiClient.get('/market-reports');
    return data.data || data;
  },
  async getLatestMarketReport(): Promise<MarketReport | null> {
    const { data } = await apiClient.get('/market-reports/latest');
    return data.data || data;
  },
  async getTestimonials(): Promise<Testimonial[]> {
    const { data } = await apiClient.get('/testimonials');
    return data.data || data;
  },
  async getPublicSettings() {
    const { data } = await apiClient.get('/settings/public');
    return data;
  },
};
