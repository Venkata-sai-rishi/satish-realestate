// src/pages/admin/AdminMarketReports.tsx
import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Loader2, Save } from 'lucide-react';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const BLANK = {
  report_month: new Date().getMonth() + 1,
  report_year:  new Date().getFullYear(),
  area:         'Cumming',
  median_list_price: '', median_sold_price: '', avg_days_on_market: '',
  homes_sold: '', homes_active: '', new_listings: '',
  list_to_sale_ratio: '', month_supply: '', yoy_price_change: '',
  summary: '', is_published: false,
};

export default function AdminMarketReports() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form,    setForm]    = useState<any>(BLANK);
  const [saving,  setSaving]  = useState(false);
  const [showForm,setShowForm]= useState(false);

  useEffect(() => {
    apiClient.get('/admin/market-reports').then(res => setReports(res.data.data || res.data))
      .catch(() => toast.error('Failed to load.')).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await apiClient.post('/admin/market-reports', form);
      setReports(prev => [res.data.data || res.data, ...prev]);
      setForm(BLANK);
      setShowForm(false);
      toast.success('Report saved!');
    } catch { toast.error('Save failed.'); }
    finally { setSaving(false); }
  };

  const deleteReport = async (id: number) => {
    if (!confirm('Delete this report?')) return;
    try {
      await apiClient.delete(`/admin/market-reports/${id}`);
      setReports(prev => prev.filter(r => r.id !== id));
      toast.success('Deleted.');
    } catch { toast.error('Delete failed.'); }
  };

  const inp = 'w-full h-10 px-3 border border-border rounded-md text-[13px] text-stone outline-none focus:border-tc bg-sand font-sans';

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone">Market Reports</h1>
          <p className="text-warm text-[13px] mt-0.5">Monthly market data reports.</p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2.5 bg-tc text-white rounded-md text-[13px] font-bold cursor-pointer hover:bg-tc-2 border-none transition-all">
          <Plus size={14} /> {showForm ? 'Cancel' : 'New Report'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-md border border-border p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-stone">Add Market Report</h3>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Month</label>
              <select value={form.report_month} onChange={e => setForm((p:any) => ({...p, report_month: +e.target.value}))} className={inp}>
                {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Year</label>
              <input type="number" value={form.report_year} onChange={e => setForm((p:any) => ({...p, report_year: +e.target.value}))} className={inp} />
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Area</label>
              <input value={form.area} onChange={e => setForm((p:any) => ({...p, area: e.target.value}))} className={inp} placeholder="Cumming" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              ['median_list_price','Median List Price'],['median_sold_price','Median Sold Price'],
              ['homes_sold','Homes Sold'],['homes_active','Active Listings'],
              ['new_listings','New Listings'],['avg_days_on_market','Avg DOM'],
              ['list_to_sale_ratio','List/Sale Ratio (%)'],['yoy_price_change','YoY Change (%)'],
            ].map(([k,l]) => (
              <div key={k}>
                <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">{l}</label>
                <input type="number" value={(form as any)[k]} onChange={e => setForm((p:any) => ({...p, [k]: e.target.value}))} className={inp} step="0.01" />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Summary</label>
            <textarea value={form.summary} onChange={e => setForm((p:any) => ({...p, summary: e.target.value}))}
              rows={3} className="w-full p-3 border border-border rounded-md text-[13px] text-stone outline-none focus:border-tc bg-sand resize-none font-sans" />
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_published} onChange={e => setForm((p:any) => ({...p, is_published: e.target.checked}))} className="accent-tc" />
              <span className="text-[13px] text-stone">Publish immediately</span>
            </label>
            <button onClick={save} disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-tc text-white rounded-md text-[13px] font-bold cursor-pointer hover:bg-tc-2 border-none transition-all disabled:opacity-60">
              {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
              {saving ? 'Saving…' : 'Save Report'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-24"><Loader2 size={20} className="animate-spin text-warm" /></div>
      ) : reports.length === 0 ? (
        <div className="bg-white rounded-md border border-border p-10 text-center shadow-sm">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-stone font-semibold">No market reports yet.</p>
          <p className="text-warm text-[14px] mt-1">Add monthly reports to power the Market Statistics dashboard.</p>
        </div>
      ) : (
        <div className="bg-white rounded-md border border-border shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr>
                {['Period','Area','Median Sold','Homes Sold','DOM','Status',''].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 px-4 py-3 bg-sand border-b border-border">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <tr key={r.id} className="hover:bg-sand/50">
                  <td className="px-4 py-3 text-[13px] text-stone border-b border-border font-semibold">{MONTHS[r.report_month-1]} {r.report_year}</td>
                  <td className="px-4 py-3 text-[13px] text-stone border-b border-border">{r.area}</td>
                  <td className="px-4 py-3 text-[13px] text-stone border-b border-border">{r.median_sold_price ? `$${Number(r.median_sold_price).toLocaleString()}` : '—'}</td>
                  <td className="px-4 py-3 text-[13px] text-stone border-b border-border">{r.homes_sold ?? '—'}</td>
                  <td className="px-4 py-3 text-[13px] text-stone border-b border-border">{r.avg_days_on_market ?? '—'} days</td>
                  <td className="px-4 py-3 border-b border-border">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${r.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {r.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 border-b border-border">
                    <button onClick={() => deleteReport(r.id)} className="p-1.5 text-warm hover:text-red-600 hover:bg-red-50 rounded cursor-pointer border-none bg-transparent transition-all">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
