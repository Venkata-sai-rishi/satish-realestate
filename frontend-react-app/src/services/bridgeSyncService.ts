import apiClient from './api';

export interface BridgeSyncRun {
  id: number;
  status: 'running' | 'completed' | 'failed';
  batch_size: number;
  max_pages: number;
  processed: number;
  pages: number;
  latest_timestamp: string | null;
  error_message: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
}

export interface BridgeSyncStatusResponse {
  summary: {
    lastModifiedTimestamp: string | null;
    syncedListingsCount: number;
    latestRun: BridgeSyncRun | null;
  };
  runs: BridgeSyncRun[];
}

export const bridgeSyncService = {
  async getStatus(): Promise<BridgeSyncStatusResponse> {
    const { data } = await apiClient.get('/admin/bridge-sync/status');
    return data;
  },

  async triggerSync(payload?: { batch?: number; pages?: number; async?: boolean }): Promise<{ message: string }> {
    const { data } = await apiClient.post('/admin/bridge-sync/trigger', payload ?? {});
    return data;
  },
};
