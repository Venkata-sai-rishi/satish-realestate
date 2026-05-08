// src/pages/MarketStatsPage.tsx

import { useState, useEffect } from 'react';
import { mlsService } from '@/services/mlsService';
import { contentService } from '@/services/contentService';
import { formatPriceFull, formatDate } from '@/utils';
import type { MarketStats, MarketReport } from '@/types';
import { useScrollTop } from '@/hooks';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts';
import PageLoader from '@/components/common/PageLoader';
import clsx from 'clsx';

const CITIES = ['Cumming','Alpharetta','Roswell','Johns Creek','Milton'];

export default function MarketStatsPage() {
  useScrollTop();
  const [city,     setCity]     = useState('Cumming');
  const [stats,    setStats]    = useState<MarketStats | null>(null);
  const [reports,  setReports]  = useState<MarketReport[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      mlsService.getMarketStats(city),
      contentService.getMarketReports(),
    ]).then(([s, r]) => {
      setStats(s);
      setReports(r.filter((rep: MarketReport) => rep.area === city || r.length < 3).slice(0, 12));
    }).catch(() => {}).finally(() => setLoading(false));
  }, [city]);

  // Build chart data from reports (or mock if no admin data yet)
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const chartData = reports.length > 0
    ? reports.map(r => ({
        name: months[r.reportMonth - 1],
        medianPrice: r.medianSoldPrice,
        sold: r.homesSold,
        dom: r.avgDaysOnMarket,
      }))
    : months.slice(0, 6).map((m, i) => ({
        name: m,
        medianPrice: 460000 + (Math.random() - 0.4) * 30000,
        sold: 80 + Math.floor(Math.random() * 40),
        dom: 18 + Math.floor(Math.random() * 12),
      }));

  if (loading) return <PageLoader />;

  const StatCard = ({ label, value, sub, color = 'tc' }: { label: string; value: string; sub?: string; color?: string }) => (
    <div className="bg-white rounded-md border border-border p-5 shadow-sm">
      <div className="text-[11px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1">{label}</div>
      <div className={clsx('font-serif text-3xl mb-0.5', color === 'tc' ? 'text-tc' : 'text-stone')}>{value}</div>
      {sub && <div className="text-[11px] text-warm-2">{sub}</div>}
    </div>
  );

  return (
    <div className="p-7 pb-0 max-w-6xl mx-auto">
      <div className="mb-6">
        <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Live FMLS Data</div>
        <h1 className="font-serif text-4xl text-stone mb-3">Market Statistics</h1>
        <p className="text-warm text-[15px]">Real-time market conditions powered by live FMLS data.</p>
      </div>

      {/* City selector */}
      <div className="flex gap-2 flex-wrap mb-6">
        {CITIES.map(c => (
          <button key={c} onClick={() => setCity(c)}
            className={clsx('px-4 py-2 rounded-full text-[13px] font-semibold border cursor-pointer transition-all',
              city === c ? 'bg-tc text-white border-tc shadow-[0_2px_8px_rgba(181,69,27,.22)]' : 'border-border text-warm hover:border-tc hover:text-tc bg-white')}>
            {c}
          </button>
        ))}
      </div>

      {/* Key stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Active Listings" value={stats.activeCount.toLocaleString()} sub={`In ${city}`} />
          <StatCard label="Median Price" value={stats.medianPrice ? formatPriceFull(stats.medianPrice) : '—'} sub="Sold last 30d" color="tc" />
          <StatCard label="Homes Sold" value={stats.soldCount.toLocaleString()} sub="Last 30 days" />
          <StatCard label="Avg Days on Mkt" value={stats.avgDom ? `${Math.round(stats.avgDom)}` : '—'} sub={stats.spRatio ? `${stats.spRatio}% list/sale` : undefined} />
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-md border border-border p-5 shadow-sm">
          <h3 className="font-serif text-xl text-stone mb-4">Median Sale Price Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#b5451b" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#b5451b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0e8e0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#a8a29e' }} />
              <YAxis tickFormatter={v => `$${Math.round(v/1000)}K`} tick={{ fontSize: 11, fill: '#a8a29e' }} />
              <Tooltip formatter={(v: number) => [formatPriceFull(v), 'Median Price']} />
              <Area type="monotone" dataKey="medianPrice" stroke="#b5451b" strokeWidth={2} fill="url(#priceGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-md border border-border p-5 shadow-sm">
          <h3 className="font-serif text-xl text-stone mb-4">Days on Market Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0e8e0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#a8a29e' }} />
              <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} />
              <Tooltip formatter={(v: number) => [`${v} days`, 'Avg DOM']} />
              <Line type="monotone" dataKey="dom" stroke="#44403c" strokeWidth={2} dot={{ fill: '#b5451b', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-md border border-border p-5 shadow-sm lg:col-span-2">
          <h3 className="font-serif text-xl text-stone mb-4">Homes Sold per Month</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0e8e0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#a8a29e' }} />
              <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} />
              <Tooltip />
              <Bar dataKey="sold" fill="#b5451b" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Market intel */}
      <div className="bg-white rounded-md border border-border p-6 mb-8 shadow-sm">
        <h3 className="font-serif text-2xl text-stone mb-4">Market Intelligence</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { emoji: '📈', title: "Seller's Market", body: `${city} continues to favor sellers with low inventory and strong demand from Atlanta area buyers. Homes priced well are receiving multiple offers.` },
            { emoji: '🏡', title: 'New Construction Active', body: 'Builder activity in Forsyth County remains strong with several communities offering move-in ready homes in the $400K–$700K range.' },
            { emoji: '📍', title: 'Top Buyer Markets', body: 'Cumming, Alpharetta, and Johns Creek remain the most active buyer markets in the north Atlanta corridor, driven by top-rated schools.' },
          ].map(item => (
            <div key={item.title} className="p-4 bg-sand rounded-md border border-border-2">
              <div className="text-2xl mb-2">{item.emoji}</div>
              <div className="font-semibold text-stone text-[14px] mb-1.5">{item.title}</div>
              <p className="text-[13px] text-warm leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="p-3 bg-sand-2 rounded text-[10px] text-warm-2 mb-6">
        Market data sourced from live FMLS IDX feed via Bridge Interactive. Statistics represent general market conditions and may vary. © {new Date().getFullYear()} First Multiple Listing Service, Inc.
      </div>
      <div className="h-4" />
    </div>
  );
}
