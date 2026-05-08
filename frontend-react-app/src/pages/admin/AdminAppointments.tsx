// src/pages/admin/AdminAppointments.tsx
import { useState, useEffect, useCallback } from 'react';
import apiClient from '@/services/api';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';
import { Eye, Trash2, Loader2, X } from 'lucide-react';
import clsx from 'clsx';

const STATUS_COLOR: Record<string,string> = {
  pending:   'bg-amber-100 text-amber-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-600',
  completed: 'bg-gray-100 text-gray-600',
  no_show:   'bg-red-50 text-red-400',
};

const APPT_TYPES: Record<string,string> = {
  buyer_consultation:  'Buyer Consultation',
  seller_consultation: 'Seller Consultation',
  showing:             'Showing',
  phone_call:          'Phone Call',
  virtual_meeting:     'Virtual Meeting',
};

export default function AdminAppointments() {
  const [items,   setItems]   = useState<any[]>([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [selected,setSelected]= useState<any | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/appointments', { params: { page } });
      setItems(res.data.data || res.data);
      setTotal(res.data.total || 0);
    } catch { toast.error('Failed to load appointments.'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: number, status: string) => {
    try {
      await apiClient.patch(`/admin/appointments/${id}`, { status });
      setItems(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      if (selected?.id === id) setSelected((p: any) => p ? { ...p, status } : null);
      toast.success('Status updated.');
    } catch { toast.error('Update failed.'); }
  };

  const deleteItem = async (id: number) => {
    if (!confirm('Delete this appointment?')) return;
    try {
      await apiClient.delete(`/admin/appointments/${id}`);
      setItems(prev => prev.filter(a => a.id !== id));
      if (selected?.id === id) setSelected(null);
      toast.success('Deleted.');
    } catch { toast.error('Delete failed.'); }
  };

  const thCls = 'text-left text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 px-4 py-3 bg-sand border-b border-border whitespace-nowrap';
  const tdCls = 'px-4 py-3 text-[13px] text-stone border-b border-border';

  return (
    <div className="space-y-4 max-w-full">
      <div>
        <h1 className="font-serif text-3xl text-stone">Appointments</h1>
        <p className="text-warm text-[13px] mt-0.5">{total} total bookings</p>
      </div>

      <div className="bg-white rounded-md border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className={thCls}>Contact</th>
                <th className={thCls}>Type</th>
                <th className={thCls}>Date / Time</th>
                <th className={thCls}>Property</th>
                <th className={thCls}>Status</th>
                <th className={thCls}>Booked</th>
                <th className={thCls}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12"><Loader2 size={20} className="animate-spin mx-auto text-warm" /></td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-warm">No appointments yet.</td></tr>
              ) : items.map(appt => (
                <tr key={appt.id} className="hover:bg-sand/50 transition-colors">
                  <td className={tdCls}>
                    <div className="font-semibold">{appt.first_name} {appt.last_name}</div>
                    <a href={`mailto:${appt.email}`} className="text-tc text-[11px] hover:underline">{appt.email}</a>
                  </td>
                  <td className={tdCls}><span className="text-[12px] bg-sand-2 px-2 py-0.5 rounded">{APPT_TYPES[appt.appointment_type] || appt.appointment_type}</span></td>
                  <td className={tdCls}>
                    <div className="text-[13px]">{formatDate(appt.preferred_date)}</div>
                    <div className="text-[11px] text-warm-2">{appt.preferred_time}</div>
                  </td>
                  <td className={tdCls}><div className="max-w-[160px] truncate text-[12px]">{appt.property_address || '—'}</div></td>
                  <td className={tdCls}>
                    <select value={appt.status} onChange={e => updateStatus(appt.id, e.target.value)}
                      className={clsx('text-[11px] font-bold px-2 py-1 rounded-full border-none outline-none cursor-pointer capitalize appearance-none', STATUS_COLOR[appt.status] || 'bg-gray-100')}>
                      {['pending','confirmed','cancelled','completed','no_show'].map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                    </select>
                  </td>
                  <td className={tdCls}><span className="text-[12px] text-warm-2">{formatDate(appt.created_at)}</span></td>
                  <td className={tdCls}>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setSelected(appt)} className="p-1.5 text-warm hover:text-tc hover:bg-tc-light rounded cursor-pointer border-none bg-transparent transition-all"><Eye size={14} /></button>
                      <button onClick={() => deleteItem(appt.id)} className="p-1.5 text-warm hover:text-red-600 hover:bg-red-50 rounded cursor-pointer border-none bg-transparent transition-all"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-stone/40 z-[300] flex items-center justify-end" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md h-full bg-white shadow-xl overflow-y-auto p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-stone">Appointment Details</h2>
              <button onClick={() => setSelected(null)} className="text-warm hover:text-stone cursor-pointer border-none bg-none"><X size={20} /></button>
            </div>
            <div className="p-4 bg-sand rounded-md border border-border">
              <div className="font-semibold text-lg text-stone">{selected.first_name} {selected.last_name}</div>
              <a href={`mailto:${selected.email}`} className="text-tc text-[14px] hover:underline block">{selected.email}</a>
              {selected.phone && <div className="text-[13px] text-warm mt-0.5">{selected.phone}</div>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Type',           value: APPT_TYPES[selected.appointment_type] || selected.appointment_type },
                { label: 'Preferred Date', value: formatDate(selected.preferred_date, 'long') },
                { label: 'Preferred Time', value: selected.preferred_time },
                { label: 'Alt Date',       value: selected.alternate_date ? formatDate(selected.alternate_date) : '—' },
                { label: 'Property',       value: selected.property_address || '—' },
                { label: 'Booked',         value: formatDate(selected.created_at, 'long') },
              ].map(row => (
                <div key={row.label}>
                  <dt className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2">{row.label}</dt>
                  <dd className="text-[13px] text-stone mt-0.5">{row.value}</dd>
                </div>
              ))}
            </div>
            {selected.notes && (
              <div>
                <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Client Notes</div>
                <div className="p-3 bg-sand rounded text-[13px] text-stone border border-border">{selected.notes}</div>
              </div>
            )}
            <div>
              <div className="text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-2">Update Status</div>
              <div className="flex flex-wrap gap-2">
                {['pending','confirmed','cancelled','completed','no_show'].map(s => (
                  <button key={s} onClick={() => updateStatus(selected.id, s)}
                    className={clsx('px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer border transition-all capitalize', selected.status === s ? 'ring-2 ring-tc ring-offset-1' : '', STATUS_COLOR[s] || 'bg-gray-100')}>
                    {s.replace(/_/g,' ')}
                  </button>
                ))}
              </div>
            </div>
            <a href={`mailto:${selected.email}?subject=Your Appointment Confirmation — Satish Kurelly`}
              className="block w-full py-3 bg-tc text-white text-[14px] font-bold rounded-md text-center cursor-pointer hover:bg-tc-2 transition-colors">
              ✉️ Email Client
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
