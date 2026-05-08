// src/pages/admin/AdminFeatured.tsx
import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import toast from 'react-hot-toast';
import { Trash2, Plus, Loader2 } from 'lucide-react';

export default function AdminFeatured() {
  const [items,   setItems]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newKey,  setNewKey]  = useState('');
  const [label,   setLabel]   = useState('');
  const [adding,  setAdding]  = useState(false);

  useEffect(() => {
    apiClient.get('/admin/featured').then(res => setItems(res.data.data || res.data))
      .catch(() => toast.error('Failed to load.')).finally(() => setLoading(false));
  }, []);

  const add = async () => {
    if (!newKey.trim()) return;
    setAdding(true);
    try {
      const res = await apiClient.post('/admin/featured', { listing_key: newKey.trim(), feature_label: label || null });
      setItems(prev => [res.data.data || res.data, ...prev]);
      setNewKey(''); setLabel('');
      toast.success('Listing featured!');
    } catch { toast.error('Failed to add. Check the listing key is valid.'); }
    finally { setAdding(false); }
  };

  const remove = async (id: number) => {
    if (!confirm('Remove from featured?')) return;
    try {
      await apiClient.delete(`/admin/featured/${id}`);
      setItems(prev => prev.filter(i => i.id !== id));
      toast.success('Removed from featured.');
    } catch { toast.error('Failed to remove.'); }
  };

  const inp = 'h-10 px-3 border border-border rounded-md text-[13px] text-stone outline-none focus:border-tc bg-sand font-sans flex-1';

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-stone">Featured Properties</h1>
        <p className="text-warm text-[13px] mt-0.5">Curate listings that appear on the homepage.</p>
      </div>

      <div className="bg-white rounded-md border border-border p-5 shadow-sm space-y-3">
        <h3 className="font-semibold text-stone text-[15px]">Add Featured Listing</h3>
        <div className="flex gap-2 flex-wrap">
          <input value={newKey} onChange={e => setNewKey(e.target.value)} placeholder="Bridge ListingKey (e.g. 7123456789)" className={inp} />
          <input value={label} onChange={e => setLabel(e.target.value)} placeholder="Label (e.g. Staff Pick)" className="h-10 px-3 border border-border rounded-md text-[13px] text-stone outline-none focus:border-tc bg-sand font-sans w-40" />
          <button onClick={add} disabled={adding || !newKey.trim()}
            className="h-10 px-4 bg-tc text-white rounded-md text-[13px] font-bold cursor-pointer hover:bg-tc-2 border-none transition-all disabled:opacity-60 flex items-center gap-2">
            {adding ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />} Add
          </button>
        </div>
        <p className="text-[11px] text-warm-2">The ListingKey is the Bridge FMLS identifier. Find it in the MLS listing URL or detail page.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-24"><Loader2 size={20} className="animate-spin text-warm" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-md border border-border text-warm">No featured listings yet. Add one above.</div>
      ) : (
        <div className="bg-white rounded-md border border-border shadow-sm overflow-hidden">
          {items.map((item, idx) => (
            <div key={item.id} className="flex items-center justify-between px-4 py-3 border-b border-border last:border-0 hover:bg-sand/50">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 bg-sand-3 rounded flex items-center justify-center text-[12px] font-bold text-warm">{idx + 1}</div>
                <div>
                  <div className="text-[14px] font-semibold text-stone font-mono">{item.listing_key}</div>
                  {item.feature_label && <div className="text-[11px] text-tc">{item.feature_label}</div>}
                  <div className="text-[11px] text-warm-2">{item.is_active ? '✓ Active' : '✗ Inactive'}{item.featured_until ? ` · Until ${item.featured_until}` : ''}</div>
                </div>
              </div>
              <button onClick={() => remove(item.id)}
                className="p-1.5 text-warm hover:text-red-600 hover:bg-red-50 rounded cursor-pointer border-none bg-transparent transition-all">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
