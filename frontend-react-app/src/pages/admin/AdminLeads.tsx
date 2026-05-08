// src/pages/admin/AdminLeads.tsx

import { useState, useEffect, useCallback } from 'react';
import apiClient from '@/services/api';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';
import { Search, Download, ChevronDown, Trash2, Loader2, Eye, X } from 'lucide-react';
import clsx from 'clsx';

interface Lead {
  id:               number;
  lead_type:        string;
  first_name:       string;
  last_name:        string;
  email:            string;
  phone:            string | null;
  message:          string | null;
  property_address: string | null;
  status:           string;
  source:           string | null;
  preferred_contact:string | null;
  preferred_time:   string | null;
  notes:            string | null;
  ip_address:       string | null;
  created_at:       string;
}

const STATUSES = ['new','contacted','follow_up','closed','spam'];
const STATUS_COLOR: Record<string,string> = {
  new:       'bg-green-100 text-green-700',
  contacted: 'bg-blue-100 text-blue-700',
  follow_up: 'bg-amber-100 text-amber-700',
  closed:    'bg-gray-100 text-gray-600',
  spam:      'bg-red-100 text-red-600',
};

export default function AdminLeads() {
  const [leads,    setLeads]    = useState<Lead[]>([]);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [status,   setStatus]   = useState('');
  const [type,     setType]     = useState('');
  const [page,     setPage]     = useState(1);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string,string|number> = { page };
      if (search) params.search = search;
      if (status) params.status = status;
      if (type)   params.leadType = type;
      const res = await apiClient.get('/admin/leads', { params });
      setLeads(res.data.data || res.data);
      setTotal(res.data.total || 0);
    } catch { toast.error('Failed to load leads.'); }
    finally { setLoading(false); }
  }, [search, status, type, page]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: number, newStatus: string) => {
    setUpdatingId(id);
    try {
      await apiClient.patch(`/admin/leads/${id}/status`, { status: newStatus });
      setLeads(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
      if (selected?.id === id) setSelected(prev => prev ? { ...prev, status: newStatus } : null);
      toast.success('Status updated.');
    } catch { toast.error('Update failed.'); }
    finally { setUpdatingId(null); }
  };

  const deleteLead = async (id: number) => {
    if (!confirm('Delete this lead permanently?')) return;
    try {
      await apiClient.delete(`/admin/leads/${id}`);
      setLeads(prev => prev.filter(l => l.id !== id));
      if (selected?.id === id) setSelected(null);
      toast.success('Lead deleted.');
    } catch { toast.error('Delete failed.'); }
  };

  const exportCsv = () => {
    window.open(apiClient.defaults.baseURL + '/admin/leads/export/csv', '_blank');
  };

  const thCls = 'text-left text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 px-4 py-3 bg-sand border-b border-border whitespace-nowrap';
  const tdCls = 'px-4 py-3 text-[13px] text-stone border-b border-border';

  return (
    <div className="space-y-4 max-w-full">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-serif text-3xl text-stone">Contact Leads</h1>
          <p className="text-warm text-[13px] mt-0.5">{total} total leads</p>
        </div>
        <button onClick={exportCsv}
          className="flex items-center gap-2 px-4 py-2.5 border border-border bg-white text-stone rounded-md text-[13px] font-semibold cursor-pointer hover:border-tc hover:text-tc transition-all">
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 p-4 bg-white rounded-md border border-border">
        <div className="flex items-center gap-2 bg-sand border border-border rounded-md px-3 py-2 flex-1 min-w-[200px]">
          <Search size={13} className="text-warm-2" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search name, email…"
            className="bg-transparent border-none text-[13px] text-stone outline-none flex-1 font-sans" />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          className="h-10 px-3 rounded-md border border-border text-[13px] text-stone outline-none bg-white focus:border-tc cursor-pointer font-sans">
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s.replace(/_/g,' ')}</option>)}
        </select>
        <select value={type} onChange={e => { setType(e.target.value); setPage(1); }}
          className="h-10 px-3 rounded-md border border-border text-[13px] text-stone outline-none bg-white focus:border-tc cursor-pointer font-sans">
          <option value="">All Types</option>
          <option value="general">General</option>
          <option value="schedule_showing">Schedule Showing</option>
          <option value="ask_question">Ask Question</option>
          <option value="mortgage_consultation">Mortgage Consultation</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-md border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className={thCls}>Name</th>
                <th className={thCls}>Email</th>
                <th className={thCls}>Type</th>
                <th className={thCls}>Status</th>
                <th className={thCls}>Date</th>
                <th className={thCls}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-warm">
                  <Loader2 size={20} className="animate-spin mx-auto" />
                </td></tr>
              ) : leads.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-warm text-[14px]">No leads found.</td></tr>
              ) : leads.map(lead => (
                <tr key={lead.id} className="hover:bg-sand/50 transition-colors">
                  <td className={tdCls}>
                    <button onClick={() => setSelected(lead)} className="text-left cursor-pointer bg-none border-none p-0">
                      <div className="font-semibold text-stone">{lead.first_name} {lead.last_name}</div>
                      {lead.phone && <div className="text-[11px] text-warm-2">{lead.phone}</div>}
                    </button>
                  </td>
                  <td className={tdCls}>
                    <a href={`mailto:${lead.email}`} className="text-tc hover:underline">{lead.email}</a>
                  </td>
                  <td className={tdCls}>
                    <span className="capitalize text-[12px] bg-sand-2 px-2 py-0.5 rounded">
                      {lead.lead_type.replace(/_/g,' ')}
                    </span>
                  </td>
                  <td className={tdCls}>
                    <div className="relative">
                      <select
                        value={lead.status}
                        onChange={e => updateStatus(lead.id, e.target.value)}
                        disabled={updatingId === lead.id}
                        className={clsx('text-[11px] font-bold px-2 py-1 rounded-full border-none outline-none cursor-pointer capitalize appearance-none pr-5', STATUS_COLOR[lead.status] || 'bg-gray-100')}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                      </select>
                    </div>
                  </td>
                  <td className={tdCls}>
                    <span className="text-[12px] text-warm-2">{formatDate(lead.created_at)}</span>
                  </td>
                  <td className={tdCls}>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setSelected(lead)}
                        className="p-1.5 text-warm hover:text-tc hover:bg-tc-light rounded cursor-pointer border-none bg-transparent transition-all">
                        <Eye size={14} />
                      </button>
                      <button onClick={() => deleteLead(lead.id)}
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

        {/* Pagination */}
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

      {/* Lead detail drawer */}
      {selected && (
        <div className="fixed inset-0 bg-stone/40 z-[300] flex items-center justify-end" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md h-full bg-white shadow-xl overflow-y-auto p-6 space-y-5" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-stone">Lead Details</h2>
              <button onClick={() => setSelected(null)} className="text-warm hover:text-stone cursor-pointer border-none bg-none">
                <X size={20} />
              </button>
            </div>

            <div className="p-4 bg-sand rounded-md border border-border space-y-2">
              <div className="font-semibold text-lg text-stone">{selected.first_name} {selected.last_name}</div>
              <a href={`mailto:${selected.email}`} className="text-tc text-[14px] hover:underline block">{selected.email}</a>
              {selected.phone && <div className="text-[13px] text-warm">{selected.phone}</div>}
            </div>

            <div className="space-y-3">
              {[
                { label:'Lead Type',   value: selected.lead_type.replace(/_/g,' ') },
                { label:'Status',      value: selected.status },
                { label:'Source',      value: selected.source || '—' },
                { label:'Pref. Contact',value: selected.preferred_contact || '—' },
                { label:'Pref. Time',  value: selected.preferred_time || '—' },
                { label:'Property',    value: selected.property_address || '—' },
                { label:'IP Address',  value: selected.ip_address || '—' },
                { label:'Submitted',   value: formatDate(selected.created_at, 'long') },
              ].map(row => (
                <div key={row.label}>
                  <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2">{row.label}</div>
                  <div className="text-[14px] text-stone mt-0.5 capitalize">{row.value}</div>
                </div>
              ))}
            </div>

            {selected.message && (
              <div>
                <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">Message</div>
                <div className="p-3 bg-sand rounded-md text-[13px] text-stone leading-relaxed border border-border">{selected.message}</div>
              </div>
            )}

            <div>
              <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">Update Status</div>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map(s => (
                  <button key={s} onClick={() => updateStatus(selected.id, s)}
                    className={clsx('px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer border transition-all capitalize',
                      selected.status === s ? 'ring-2 ring-tc ring-offset-1' : '', STATUS_COLOR[s])}>
                    {s.replace(/_/g,' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <a href={`mailto:${selected.email}`}
                className="flex-1 py-2.5 bg-tc text-white text-[13px] font-bold rounded-md text-center cursor-pointer hover:bg-tc-2 transition-colors">
                ✉️ Email Lead
              </a>
              <button onClick={() => deleteLead(selected.id)}
                className="px-4 py-2.5 bg-red-50 text-red-600 text-[13px] font-bold rounded-md cursor-pointer hover:bg-red-100 transition-colors border-none">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
