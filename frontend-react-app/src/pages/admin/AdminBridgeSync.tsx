import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, RefreshCcw, Play } from 'lucide-react';
import { bridgeSyncService, type BridgeSyncRun } from '@/services/bridgeSyncService';

function formatDt(value?: string | null): string {
  if (!value) return '-';
  return new Date(value).toLocaleString();
}

export default function AdminBridgeSync() {
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [runs, setRuns] = useState<BridgeSyncRun[]>([]);
  const [summary, setSummary] = useState<{
    lastModifiedTimestamp: string | null;
    syncedListingsCount: number;
    latestRun: BridgeSyncRun | null;
  } | null>(null);
  const lastSeenRunId = useRef<number | null>(null);

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await bridgeSyncService.getStatus();
      setRuns(data.runs ?? []);
      setSummary(data.summary);

      const latest = data.summary?.latestRun;
      if (latest && lastSeenRunId.current !== null && latest.id !== lastSeenRunId.current) {
        if (latest.status === 'completed') {
          toast.success(`Bridge sync completed: ${latest.processed} listings synced.`);
        } else if (latest.status === 'failed') {
          toast.error(`Bridge sync failed: ${latest.error_message ?? 'Unknown error'}`);
        }
      }
      if (latest) {
        lastSeenRunId.current = latest.id;
      }
    } catch {
      toast.error('Failed to load Bridge sync status.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    const id = window.setInterval(() => {
      void load(true);
    }, 8000);
    return () => window.clearInterval(id);
  }, []);

  const latest = useMemo(() => summary?.latestRun ?? null, [summary]);

  const trigger = async () => {
    setTriggering(true);
    try {
      await bridgeSyncService.triggerSync({ batch: 1000, pages: 20 });
      toast.success('Bridge sync started.');
      await load(true);
    } catch {
      toast.error('Failed to start sync.');
    } finally {
      setTriggering(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader2 size={24} className="animate-spin text-warm" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone">Bridge Sync Monitor</h1>
          <p className="text-warm text-[13px] mt-0.5">
            Near real-time status updates every 8 seconds with admin notifications.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="ds-btn-secondary py-2 px-4 text-[13px] gap-2"
          >
            <RefreshCcw size={14} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => void trigger()}
            disabled={triggering}
            className="ds-btn-primary py-2 px-4 text-[13px] gap-2"
          >
            {triggering ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {triggering ? 'Running...' : 'Run Sync Now'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-white border border-border rounded-md p-4">
          <div className="text-[11px] uppercase tracking-wide text-warm-2">Synced Listings</div>
          <div className="text-2xl font-serif text-stone mt-1">{summary?.syncedListingsCount?.toLocaleString() ?? 0}</div>
        </div>
        <div className="bg-white border border-border rounded-md p-4">
          <div className="text-[11px] uppercase tracking-wide text-warm-2">Last Bridge Timestamp</div>
          <div className="text-[13px] text-stone mt-1 break-all">{summary?.lastModifiedTimestamp ?? '-'}</div>
        </div>
        <div className="bg-white border border-border rounded-md p-4">
          <div className="text-[11px] uppercase tracking-wide text-warm-2">Latest Run Status</div>
          <div className="text-[13px] mt-1">
            <span className="font-semibold text-stone">{latest?.status ?? '-'}</span>
            {latest?.processed ? <span className="text-warm"> · {latest.processed} processed</span> : null}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-md border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border font-semibold text-[13px] text-stone">Recent Sync Runs</div>
        <div className="overflow-auto">
          <table className="min-w-full text-[12px]">
            <thead className="bg-sand text-warm-2">
              <tr>
                <th className="text-left px-3 py-2">ID</th>
                <th className="text-left px-3 py-2">Status</th>
                <th className="text-left px-3 py-2">Processed</th>
                <th className="text-left px-3 py-2">Pages</th>
                <th className="text-left px-3 py-2">Started</th>
                <th className="text-left px-3 py-2">Finished</th>
                <th className="text-left px-3 py-2">Error</th>
              </tr>
            </thead>
            <tbody>
              {runs.length === 0 ? (
                <tr>
                  <td className="px-3 py-4 text-warm" colSpan={7}>No sync runs yet.</td>
                </tr>
              ) : runs.map((run) => (
                <tr key={run.id} className="border-t border-border">
                  <td className="px-3 py-2 text-stone">{run.id}</td>
                  <td className="px-3 py-2 text-stone">{run.status}</td>
                  <td className="px-3 py-2 text-stone">{run.processed}</td>
                  <td className="px-3 py-2 text-stone">{run.pages}</td>
                  <td className="px-3 py-2 text-warm">{formatDt(run.started_at)}</td>
                  <td className="px-3 py-2 text-warm">{formatDt(run.finished_at)}</td>
                  <td className="px-3 py-2 text-red-600 max-w-[320px] truncate" title={run.error_message ?? ''}>
                    {run.error_message ?? '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
