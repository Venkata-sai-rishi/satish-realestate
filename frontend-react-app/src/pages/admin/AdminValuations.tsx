// src/pages/admin/AdminValuations.tsx

import { useState, useEffect, useCallback } from 'react';
import apiClient from '@/services/api';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';
import { Eye, Trash2, Loader2, X } from 'lucide-react';
import clsx from 'clsx';

interface Valuation {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  property_address: string;
  city: string;
  state: string;
  zip: string;
  bedrooms: number | null;
  bathrooms: number | null;
  sqft: number | null;
  year_built: number | null;
  property_type: string | null;
  condition_rating: number | null;
  has_pool: boolean;
  has_garage: boolean;
  recent_updates: string | null;
  timeline: string;
  estimated_value_min: number | null;
  estimated_value_max: number | null;
  status: string;
  admin_notes: string | null;
  created_at: string;
}

const STATUS_COLOR: Record<string, string> = {
  new:         'bg-green-100 text-green-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed:   'bg-gray-100 text-gray-600',
  follow_up:   'bg-amber-100 text-amber-700',
};

const CONDITION_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
const TIMELINE_LABELS: Record<string, string> = {
  asap: 'ASAP', '1_3_months': '1–3 Months', '3_6_months': '3–6 Months',
  '6_plus': '6+ Months', just_curious: 'Just Curious',
};

export default function AdminValuations() {
  const [items,    setItems]    = useState<Valuation[]>([]);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [page,     setPage]     = useState(1);
  const [selected, setSelected] = useState<Valuation | null>(null);
  const [notes,    setNotes]    = useState('');
  const [saving,   setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/valuations', { params: { page } });
      setItems(res.data.data || res.data);
      setTotal(res.data.total || 0);
    } catch { toast.error('Failed to load valuations.'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: number, status: string) => {
    try {
      await apiClient.patch(`/admin/valuations/${id}`, { status });
      setItems(prev => prev.map(v => v.id === id ? { ...v, status } : v));
      if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null);
      toast.success('Status updated.');
    } catch { toast.error('Update failed.'); }
  };

  const saveNotes = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await apiClient.patch(`/admin/valuations/${selected.id}`, { admin_notes: notes });
      setItems(prev => prev.map(v => v.id === selected.id ? { ...v, admin_notes: notes } : v));
      setSelected(prev => prev ? { ...prev, admin_notes: notes } : null);
      toast.success('Notes saved.');
    } catch { toast.error('Save failed.'); }
    finally { setSaving(false); }
  };

  const deleteItem = async (id: number) => {
    if (!confirm('Delete this valuation request?')) return;
    try {
      await apiClient.delete(`/admin/valuations/${id}`);
      setItems(prev => prev.filter(v => v.id !== id));
      if (selected?.id === id) setSelected(null);
      toast.success('Deleted.');
    } catch { toast.error('Delete failed.'); }
  };

  const openDetail = (v: Valuation) => {
    setSelected(v);
    setNotes(v.admin_notes || '');
  };

  const thCls = 'text-left text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 px-4 py-3 bg-sand border-b border-border whitespace-nowrap';
  const tdCls = 'px-4 py-3 text-[13px] text-stone border-b border-border';

  return (
    <div className="space-y-4 max-w-full">
      <div>
        <h1 className="font-serif text-3xl text-stone">Valuation Requests</h1>
        <p className="text-warm text-[13px] mt-0.5">{total} total requests</p>
      </div>

      <div className="bg-white rounded-md border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className={thCls}>Contact</th>
                <th className={thCls}>Property</th>
                <th className={thCls}>Details</th>
                <th className={thCls}>Timeline</th>
                <th className={thCls}>Status</th>
                <th className={thCls}>Date</th>
                <th className={thCls}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12">
                  <Loader2 size={20} className="animate-spin mx-auto text-warm" />
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-warm">No valuation requests yet.</td></tr>
              ) : items.map(item => (
                <tr key={item.id} className="hover:bg-sand/50 transition-colors">
                  <td className={tdCls}>
                    <div className="font-semibold">{item.first_name} {item.last_name}</div>
                    <a href={`mailto:${item.email}`} className="text-tc text-[11px] hover:underline">{item.email}</a>
                  </td>
                  <td className={tdCls}>
                    <div className="max-w-[180px]">
                      <div className="text-[13px] truncate">{item.property_address}</div>
                      <div className="text-[11px] text-warm-2">{item.city}, {item.state} {item.zip}</div>
                    </div>
                  </td>
                  <td className={tdCls}>
                    <div className="text-[12px] space-y-0.5">
                      {item.bedrooms && <div>{item.bedrooms} bd / {item.bathrooms} ba</div>}
                      {item.sqft && <div>{item.sqft.toLocaleString()} sqft</div>}
                      {item.year_built && <div>Built {item.year_built}</div>}
                    </div>
                  </td>
                  <td className={tdCls}>
                    <span className="text-[12px] bg-sand-2 px-2 py-0.5 rounded capitalize">
                      {TIMELINE_LABELS[item.timeline] || item.timeline}
                    </span>
                  </td>
                  <td className={tdCls}>
                    <select
                      value={item.status}
                      onChange={e => updateStatus(item.id, e.target.value)}
                      className={clsx('text-[11px] font-bold px-2 py-1 rounded-full border-none outline-none cursor-pointer capitalize appearance-none', STATUS_COLOR[item.status] || 'bg-gray-100')}
                    >
                      {['new','in_progress','completed','follow_up'].map(s => (
                        <option key={s} value={s}>{s.replace(/_/g,' ')}</option>
                      ))}
                    </select>
                  </td>
                  <td className={tdCls}>
                    <span className="text-[12px] text-warm-2">{formatDate(item.created_at)}</span>
                  </td>
                  <td className={tdCls}>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openDetail(item)}
                        className="p-1.5 text-warm hover:text-tc hover:bg-tc-light rounded cursor-pointer border-none bg-transparent transition-all">
                        <Eye size={14} />
                      </button>
                      <button onClick={() => deleteItem(item.id)}
                        className="p-1.5 text-warm hover:text-red-600 hover:bg-red-50 rounded cursor-pointer border-none bg-transparent transition-all">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {total > 25 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <span className="text-[12px] text-warm">Page {page} of {Math.ceil(total/25)}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
                className="px-3 py-1.5 border border-border rounded text-[12px] cursor-pointer hover:border-tc disabled:opacity-40 bg-white">Prev</button>
              <button onClick={() => setPage(p => p+1)} disabled={page >= Math.ceil(total/25)}
                className="px-3 py-1.5 border border-border rounded text-[12px] cursor-pointer hover:border-tc disabled:opacity-40 bg-white">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Detail drawer */}
      {selected && (
        <div className="fixed inset-0 bg-stone/40 z-[300] flex items-center justify-end" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg h-full bg-white shadow-xl overflow-y-auto p-6 space-y-5" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-stone">Valuation Details</h2>
              <button onClick={() => setSelected(null)} className="text-warm hover:text-stone cursor-pointer border-none bg-none"><X size={20} /></button>
            </div>

            <div className="p-4 bg-sand rounded-md border border-border">
              <div className="font-semibold text-lg text-stone">{selected.first_name} {selected.last_name}</div>
              <a href={`mailto:${selected.email}`} className="text-tc text-[14px] hover:underline block">{selected.email}</a>
              {selected.phone && <div className="text-[13px] text-warm mt-0.5">{selected.phone}</div>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Address',    value: selected.property_address },
                { label: 'City/State', value: `${selected.city}, ${selected.state} ${selected.zip}` },
                { label: 'Bedrooms',   value: selected.bedrooms ?? '—' },
                { label: 'Bathrooms',  value: selected.bathrooms ?? '—' },
                { label: 'Sq Ft',      value: selected.sqft?.toLocaleString() ?? '—' },
                { label: 'Year Built', value: selected.year_built ?? '—' },
                { label: 'Type',       value: selected.property_type ?? '—' },
                { label: 'Condition',  value: selected.condition_rating ? CONDITION_LABELS[selected.condition_rating] : '—' },
                { label: 'Pool',       value: selected.has_pool ? '✓ Yes' : 'No' },
                { label: 'Garage',     value: selected.has_garage ? '✓ Yes' : 'No' },
                { label: 'Timeline',   value: TIMELINE_LABELS[selected.timeline] || selected.timeline },
                { label: 'Submitted',  value: formatDate(selected.created_at, 'long') },
              ].map(row => (
                <div key={row.label}>
                  <dt className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2">{row.label}</dt>
                  <dd className="text-[13px] text-stone mt-0.5">{String(row.value)}</dd>
                </div>
              ))}
            </div>

            {selected.recent_updates && (
              <div>
                <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Recent Updates</div>
                <div className="p-3 bg-sand rounded text-[13px] text-stone border border-border">{selected.recent_updates}</div>
              </div>
            )}

            <div>
              <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">Admin Notes</div>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                className="w-full p-3 border border-border rounded-md text-[13px] text-stone outline-none focus:border-tc bg-sand resize-none font-sans"
                placeholder="Internal notes, estimated value range, follow-up plan…"
              />
              <button onClick={saveNotes} disabled={saving}
                className="mt-2 px-4 py-2 bg-tc text-white rounded-md text-[13px] font-bold cursor-pointer hover:bg-tc-2 border-none transition-colors disabled:opacity-60 flex items-center gap-2">
                {saving && <Loader2 size={13} className="animate-spin" />}
                {saving ? 'Saving…' : 'Save Notes'}
              </button>
            </div>

            <div>
              <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-2">Update Status</div>
              <div className="flex flex-wrap gap-2">
                {['new','in_progress','completed','follow_up'].map(s => (
                  <button key={s} onClick={() => updateStatus(selected.id, s)}
                    className={clsx('px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer border transition-all capitalize',
                      selected.status === s ? 'ring-2 ring-tc ring-offset-1' : '', STATUS_COLOR[s] || 'bg-gray-100')}>
                    {s.replace(/_/g,' ')}
                  </button>
                ))}
              </div>
            </div>

            <a href={`mailto:${selected.email}?subject=Your Home Valuation — ${selected.property_address}`}
              className="block w-full py-3 bg-tc text-white text-[14px] font-bold rounded-md text-center cursor-pointer hover:bg-tc-2 transition-colors">
              ✉️ Email Client
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
