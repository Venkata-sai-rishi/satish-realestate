// src/pages/admin/AdminSettings.tsx

import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import toast from 'react-hot-toast';
import { Loader2, Save } from 'lucide-react';

interface Setting { setting_key: string; setting_value: string | null; label: string | null; group: string; setting_type: string; }

const GROUPS = [
  { key: 'agent',       label: 'Agent Info' },
  { key: 'homepage',    label: 'Homepage Content' },
  { key: 'seo',         label: 'SEO' },
  { key: 'integrations',label: 'Integrations' },
];

export default function AdminSettings() {
  const [settings,  setSettings]  = useState<Setting[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [activeGroup, setActiveGroup] = useState('agent');
  const [values,    setValues]    = useState<Record<string,string>>({});

  useEffect(() => {
    apiClient.get('/admin/settings').then(res => {
      const data: Setting[] = res.data.data || res.data;
      setSettings(data);
      const v: Record<string,string> = {};
      data.forEach(s => { v[s.setting_key] = s.setting_value || ''; });
      setValues(v);
    }).catch(() => toast.error('Failed to load settings.')).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await apiClient.post('/admin/settings', { settings: values });
      toast.success('Settings saved successfully.');
    } catch { toast.error('Save failed.'); }
    finally { setSaving(false); }
  };

  const groupSettings = settings.filter(s => s.group === activeGroup);

  const inp = 'w-full px-4 py-2.5 border border-border rounded-md text-[14px] text-stone outline-none focus:border-tc focus:bg-white bg-sand transition-all font-sans';

  if (loading) return <div className="flex items-center justify-center h-40"><Loader2 size={24} className="animate-spin text-warm" /></div>;

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone">Site Settings</h1>
          <p className="text-warm text-[13px] mt-0.5">Configure your website content and integrations.</p>
        </div>
        <button onClick={save} disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-tc text-white rounded-md text-[13px] font-bold cursor-pointer hover:bg-tc-2 border-none transition-all disabled:opacity-60">
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving…' : 'Save All'}
        </button>
      </div>

      {/* Group tabs */}
      <div className="flex gap-2 flex-wrap">
        {GROUPS.map(g => (
          <button key={g.key} onClick={() => setActiveGroup(g.key)}
            className={`px-4 py-2 rounded-md text-[13px] font-semibold border cursor-pointer transition-all ${activeGroup === g.key ? 'bg-tc text-white border-tc' : 'bg-white text-stone border-border hover:border-tc'}`}>
            {g.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-md border border-border p-6 shadow-sm space-y-5">
        {groupSettings.length === 0 ? (
          <p className="text-warm text-[14px]">No settings in this group.</p>
        ) : groupSettings.map(setting => (
          <div key={setting.setting_key}>
            <label className="block text-[11px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">
              {setting.label || setting.setting_key}
            </label>
            {setting.setting_type === 'textarea' ? (
              <textarea
                value={values[setting.setting_key] || ''}
                onChange={e => setValues(prev => ({ ...prev, [setting.setting_key]: e.target.value }))}
                rows={3}
                className={`${inp} resize-none`}
              />
            ) : setting.setting_type === 'boolean' ? (
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={values[setting.setting_key] === '1' || values[setting.setting_key] === 'true'}
                  onChange={e => setValues(prev => ({ ...prev, [setting.setting_key]: e.target.checked ? '1' : '0' }))}
                  className="w-5 h-5 accent-tc"
                />
                <span className="text-[14px] text-stone">Enabled</span>
              </label>
            ) : (
              <input
                type="text"
                value={values[setting.setting_key] || ''}
                onChange={e => setValues(prev => ({ ...prev, [setting.setting_key]: e.target.value }))}
                className={inp}
              />
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button onClick={save} disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-tc text-white rounded-md text-[14px] font-bold cursor-pointer hover:bg-tc-2 border-none transition-all disabled:opacity-60">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
