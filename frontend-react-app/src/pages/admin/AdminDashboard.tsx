// src/pages/admin/AdminDashboard.tsx

import { useEffect, useState } from 'react';
import apiClient from '@/services/api';
import { formatDate } from '@/utils';
import { useNavigate } from 'react-router-dom';
import { Users, FileCheck, CalendarCheck, TrendingUp, ArrowRight, Loader2 } from 'lucide-react';
import clsx from 'clsx';

interface DashboardData {
  totalLeads:          number;
  newLeads:            number;
  totalValuations:     number;
  pendingValuations:   number;
  totalAppointments:   number;
  pendingAppointments: number;
  leadsThisMonth:      number;
  recentLeads:         { id: number; first_name: string; last_name: string; email: string; lead_type: string; status: string; created_at: string }[];
  leadsByType:         { lead_type: string; total: number }[];
  leadsByStatus:       { status: string; total: number }[];
}

const STATUS_COLOR: Record<string, string> = {
  new:        'bg-green-100 text-green-700',
  contacted:  'bg-blue-100 text-blue-700',
  follow_up:  'bg-amber-100 text-amber-700',
  closed:     'bg-gray-100 text-gray-600',
  spam:       'bg-red-100 text-red-600',
};

export default function AdminDashboard() {
  const [data,    setData]    = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    apiClient.get('/admin/dashboard').then(res => setData(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <Loader2 size={28} className="animate-spin text-tc" />
    </div>
  );

  if (!data) return <div className="text-warm">Unable to load dashboard data.</div>;

  const cards = [
    { icon: <Users size={20} />,       label: 'Total Leads',       value: data.totalLeads,       badge: data.newLeads,           badgeLabel: 'new',     path: '/admin/leads' },
    { icon: <FileCheck size={20} />,   label: 'Valuation Requests',value: data.totalValuations,  badge: data.pendingValuations,  badgeLabel: 'pending', path: '/admin/valuations' },
    { icon: <CalendarCheck size={20}/>,label: 'Appointments',      value: data.totalAppointments,badge: data.pendingAppointments,badgeLabel: 'pending', path: '/admin/appointments' },
    { icon: <TrendingUp size={20} />,  label: 'Leads This Month',  value: data.leadsThisMonth,   badge: null,                    badgeLabel: '',        path: '/admin/leads' },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-serif text-3xl text-stone">Dashboard</h1>
        <p className="text-warm text-[14px] mt-1">Overview of leads, valuations, and appointments.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(card => (
          <button key={card.label} onClick={() => navigate(card.path)}
            className="bg-white rounded-md border border-border p-5 text-left cursor-pointer hover:border-tc hover:shadow-md transition-all group">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-tc-light rounded-lg flex items-center justify-center text-tc group-hover:bg-tc group-hover:text-white transition-all">{card.icon}</div>
              {card.badge !== null && card.badge > 0 && (
                <span className="text-[11px] font-bold px-2 py-0.5 bg-tc text-white rounded-full">{card.badge} {card.badgeLabel}</span>
              )}
            </div>
            <div className="font-serif text-3xl text-stone">{card.value.toLocaleString()}</div>
            <div className="text-[12px] text-warm mt-0.5">{card.label}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent leads */}
        <div className="bg-white rounded-md border border-border shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="font-semibold text-stone">Recent Leads</h3>
            <button onClick={() => navigate('/admin/leads')}
              className="text-[12px] text-tc hover:underline flex items-center gap-1 cursor-pointer bg-none border-none">
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="divide-y divide-border">
            {data.recentLeads.map(lead => (
              <div key={lead.id} className="flex items-center gap-3 p-3.5 hover:bg-sand transition-colors cursor-pointer" onClick={() => navigate('/admin/leads')}>
                <div className="w-8 h-8 bg-tc-light rounded-full flex items-center justify-center font-bold text-tc text-[13px] flex-shrink-0">
                  {lead.first_name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-stone truncate">{lead.first_name} {lead.last_name}</div>
                  <div className="text-[11px] text-warm-2 truncate">{lead.email}</div>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className={clsx('text-[10px] font-bold px-2 py-0.5 rounded-full capitalize', STATUS_COLOR[lead.status] || 'bg-gray-100 text-gray-600')}>
                    {lead.status}
                  </span>
                  <span className="text-[10px] text-warm-2">{formatDate(lead.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leads by type */}
        <div className="bg-white rounded-md border border-border shadow-sm">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold text-stone">Leads by Type</h3>
          </div>
          <div className="p-4 space-y-3">
            {data.leadsByType.map(item => {
              const pct = data.totalLeads > 0 ? Math.round((item.total / data.totalLeads) * 100) : 0;
              return (
                <div key={item.lead_type}>
                  <div className="flex justify-between text-[13px] mb-1">
                    <span className="text-stone capitalize">{item.lead_type.replace(/_/g,' ')}</span>
                    <span className="font-semibold text-stone">{item.total}</span>
                  </div>
                  <div className="h-1.5 bg-sand-3 rounded-full overflow-hidden">
                    <div className="h-full bg-tc rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="p-4 border-t border-border">
            <h4 className="font-semibold text-[13px] text-stone mb-3">By Status</h4>
            <div className="flex flex-wrap gap-2">
              {data.leadsByStatus.map(s => (
                <span key={s.status} className={clsx('text-[11px] font-bold px-2.5 py-1 rounded-full', STATUS_COLOR[s.status] || 'bg-gray-100 text-gray-600')}>
                  {s.status}: {s.total}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
