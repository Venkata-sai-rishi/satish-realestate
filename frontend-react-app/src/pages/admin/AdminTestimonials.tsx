// src/pages/admin/AdminTestimonials.tsx
import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Loader2, Edit2, X, Save } from 'lucide-react';

const BLANK = { client_name:'', client_location:'', transaction_type:'buyer', rating:5, review_text:'', is_active:true, is_featured:false, sort_order:0 };

export default function AdminTestimonials() {
  const [items,   setItems]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [saving,  setSaving]  = useState(false);
  const [form,    setForm]    = useState<any>(BLANK);

  useEffect(() => {
    apiClient.get('/admin/testimonials').then(res => setItems(res.data.data || res.data))
      .catch(() => toast.error('Failed to load.')).finally(() => setLoading(false));
  }, []);

  const openNew  = () => { setEditing('new'); setForm(BLANK); };
  const openEdit = (item: any) => { setEditing(item.id); setForm({ ...item }); };

  const save = async () => {
    setSaving(true);
    try {
      let res: any;
      if (editing === 'new') {
        res = await apiClient.post('/admin/testimonials', form);
        setItems(prev => [res.data.data || res.data, ...prev]);
      } else {
        res = await apiClient.put(`/admin/testimonials/${editing}`, form);
        setItems(prev => prev.map(i => i.id === editing ? (res.data.data || res.data) : i));
      }
      setEditing(null);
      toast.success(editing === 'new' ? 'Testimonial added.' : 'Testimonial updated.');
    } catch { toast.error('Save failed.'); }
    finally { setSaving(false); }
  };

  const deleteItem = async (id: number) => {
    if (!confirm('Delete testimonial?')) return;
    try {
      await apiClient.delete(`/admin/testimonials/${id}`);
      setItems(prev => prev.filter(i => i.id !== id));
      toast.success('Deleted.');
    } catch { toast.error('Delete failed.'); }
  };

  const inp = 'w-full h-10 px-3 border border-border rounded-md text-[13px] text-stone outline-none focus:border-tc bg-sand font-sans';

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone">Testimonials</h1>
          <p className="text-warm text-[13px] mt-0.5">{items.length} testimonials</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-tc text-white rounded-md text-[13px] font-bold cursor-pointer hover:bg-tc-2 border-none transition-all">
          <Plus size={14} /> Add Testimonial
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-24"><Loader2 size={20} className="animate-spin text-warm" /></div>
      ) : items.map(item => (
        <div key={item.id} className="bg-white rounded-md border border-border p-4 shadow-sm flex items-start gap-4">
          <div className="w-10 h-10 bg-tc-light rounded-full flex items-center justify-center font-bold text-tc text-sm flex-shrink-0">
            {item.client_name?.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-semibold text-stone text-[14px]">{item.client_name}</span>
              {item.is_featured && <span className="text-[10px] bg-tc text-white px-2 py-0.5 rounded-full">Featured</span>}
              {!item.is_active && <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Inactive</span>}
            </div>
            {item.client_location && <div className="text-[12px] text-warm-2 mb-1">{item.client_location}</div>}
            <div className="text-amber-400 text-sm mb-1">{'★'.repeat(item.rating)}{'☆'.repeat(5-item.rating)}</div>
            <p className="text-[13px] text-stone line-clamp-2">{item.review_text}</p>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            <button onClick={() => openEdit(item)} className="p-1.5 text-warm hover:text-tc hover:bg-tc-light rounded cursor-pointer border-none bg-transparent"><Edit2 size={14} /></button>
            <button onClick={() => deleteItem(item.id)} className="p-1.5 text-warm hover:text-red-600 hover:bg-red-50 rounded cursor-pointer border-none bg-transparent"><Trash2 size={14} /></button>
          </div>
        </div>
      ))}

      {/* Edit drawer */}
      {editing !== null && (
        <div className="fixed inset-0 bg-stone/40 z-[300] flex items-center justify-end" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md h-full bg-white shadow-xl overflow-y-auto p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-stone">{editing === 'new' ? 'Add Testimonial' : 'Edit Testimonial'}</h2>
              <button onClick={() => setEditing(null)} className="text-warm hover:text-stone cursor-pointer border-none bg-none"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Client Name *</label>
                <input value={form.client_name} onChange={e => setForm((p:any) => ({...p, client_name: e.target.value}))} className={inp} placeholder="Jane Smith" />
              </div>
              <div>
                <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Location</label>
                <input value={form.client_location || ''} onChange={e => setForm((p:any) => ({...p, client_location: e.target.value}))} className={inp} placeholder="Cumming, GA" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Type</label>
                  <select value={form.transaction_type} onChange={e => setForm((p:any) => ({...p, transaction_type: e.target.value}))} className={inp}>
                    <option value="buyer">Buyer</option><option value="seller">Seller</option>
                    <option value="both">Both</option><option value="renter">Renter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Rating</label>
                  <select value={form.rating} onChange={e => setForm((p:any) => ({...p, rating: +e.target.value}))} className={inp}>
                    {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">Review Text *</label>
                <textarea value={form.review_text} onChange={e => setForm((p:any) => ({...p, review_text: e.target.value}))}
                  rows={4} className="w-full p-3 border border-border rounded-md text-[13px] text-stone outline-none focus:border-tc bg-sand resize-none font-sans" />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_active} onChange={e => setForm((p:any) => ({...p, is_active: e.target.checked}))} className="accent-tc" />
                  <span className="text-[13px] text-stone">Active</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_featured} onChange={e => setForm((p:any) => ({...p, is_featured: e.target.checked}))} className="accent-tc" />
                  <span className="text-[13px] text-stone">Featured</span>
                </label>
              </div>
            </div>
            <button onClick={save} disabled={saving}
              className="w-full py-3 bg-tc text-white rounded-md font-bold text-[14px] cursor-pointer hover:bg-tc-2 border-none transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {saving ? 'Saving…' : 'Save Testimonial'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
