// src/pages/HomePage.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { mlsService } from '@/services/mlsService';
import { contentService } from '@/services/contentService';
import ListingCard from '@/components/listings/ListingCard';
import { SkeletonCard } from '@/components/listings/SkeletonCard';
import { formatPriceFull, formatDate } from '@/utils';
import type { Listing, Testimonial, MarketStats } from '@/types';
import { Search, TrendingUp, Home, Users, Star, MapPin, ArrowRight, Calendar, ChevronRight } from 'lucide-react';
import { useScrollTop } from '@/hooks';

const CITIES = ['Cumming', 'Alpharetta', 'Roswell', 'Johns Creek', 'Milton', 'Canton', 'Woodstock', 'Suwanee'];

export default function HomePage() {
  useScrollTop();
  const navigate = useNavigate();
  const [search, setSearch]           = useState('');
  const [featured, setFeatured]       = useState<Listing[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [stats, setStats]             = useState<MarketStats | null>(null);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    mlsService.getFeatured().then(res => { setFeatured(res.data.slice(0, 6)); setLoadingFeatured(false); }).catch(() => setLoadingFeatured(false));
    contentService.getTestimonials().then(res => setTestimonials(res.slice(0, 3))).catch(() => {});
    mlsService.getMarketStats('Cumming').then(setStats).catch(() => {});
  }, []);

  const handleSearch = (e: React.KeyboardEvent | React.MouseEvent) => {
    if (('key' in e && e.key !== 'Enter') && e.type !== 'click') return;
    if (search.trim()) navigate(`/search?city=${encodeURIComponent(search.trim())}`);
    else navigate('/search');
  };

  return (
    <div className="bg-sand min-h-screen">
      <Helmet>
        <title>Satish Kurelly | Georgia Real Estate</title>
        <meta
          name="description"
          content="Search live FMLS listings across Cumming, Alpharetta, Roswell & Metro Atlanta. Featured homes, market stats, and expert guidance from Satish Kurelly."
        />
      </Helmet>

      {/* ─── Hero ──────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-stone to-stone-2 min-h-[480px] flex items-center px-8 py-16 overflow-hidden">
        {/* Subtle pattern */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-tc/10 rounded-full blur-3xl" />
        <div className="absolute -left-10 -bottom-10 w-60 h-60 bg-tc/5 rounded-full blur-2xl" />

        <div className="relative max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-tc/15 text-tc-light border border-tc/25 rounded-full text-[11px] font-bold tracking-[2px] uppercase mb-5">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              Live FMLS · Forsyth County · Metro Atlanta
            </div>
            <h1 className="font-serif text-5xl md:text-6xl text-white mb-4 leading-[1.1]">
              Your Guide to<br />
              <span className="text-tc italic">Georgia Living</span>
            </h1>
            <p className="text-warm-3 text-[16px] leading-relaxed mb-8 max-w-xl">
              Expert real estate across Metro Atlanta, Cumming, Alpharetta, Roswell &amp; beyond —
              powered by live FMLS data and 14+ years of local expertise.
            </p>

            {/* Search bar */}
            <div className="flex items-center gap-0 bg-white rounded-[12px] shadow-lg overflow-hidden max-w-xl border border-white/10">
              <div className="flex items-center gap-3 px-4 flex-1">
                <Search size={17} className="text-warm-2 flex-shrink-0" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onKeyDown={handleSearch}
                  type="text"
                  placeholder="Search by city, ZIP, address…"
                  className="flex-1 h-14 bg-transparent border-none outline-none text-[15px] text-stone placeholder:text-warm-3 font-sans"
                />
              </div>
              <button
                onClick={handleSearch}
                className="h-14 px-7 bg-tc text-white font-bold text-[14px] border-none cursor-pointer hover:bg-tc-2 transition-colors whitespace-nowrap"
              >
                Search Homes
              </button>
            </div>

            {/* Quick city links */}
            <div className="flex flex-wrap gap-2 mt-4">
              {CITIES.slice(0,6).map(city => (
                <button key={city} onClick={() => navigate(`/search?city=${encodeURIComponent(city)}`)}
                  className="px-3 py-1.5 bg-white/10 text-warm-3 hover:bg-white/20 hover:text-white border border-white/10 rounded-full text-[12px] font-medium cursor-pointer transition-all">
                  {city}
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Stats floating card */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="hidden xl:block absolute right-12 top-1/2 -translate-y-1/2 bg-white/95 backdrop-blur rounded-xl p-5 shadow-lg w-52 border border-white/20"
          >
            <div className="text-[10px] font-bold tracking-[2px] uppercase text-warm-2 mb-3">Cumming Market</div>
            <div className="space-y-3">
              <div>
                <div className="font-serif text-2xl text-stone">{stats.activeCount}</div>
                <div className="text-[11px] text-warm">Active Listings</div>
              </div>
              {stats.medianPrice && (
                <div>
                  <div className="font-serif text-2xl text-stone">{formatPriceFull(stats.medianPrice)}</div>
                  <div className="text-[11px] text-warm">Median Price</div>
                </div>
              )}
              {stats.avgDom !== null && (
                <div>
                  <div className="font-serif text-2xl text-stone">{Math.round(stats.avgDom || 0)}d</div>
                  <div className="text-[11px] text-warm">Avg Days on Market</div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </section>

      {/* ─── Agent Stats Bar ──────────────────────────────────── */}
      <section className="bg-white border-b border-border px-8 py-5">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: <Home size={20} className="text-tc" />, value: '14+', label: 'Years Experience' },
            { icon: <TrendingUp size={20} className="text-tc" />, value: '$50M+', label: 'Homes Sold' },
            { icon: <Users size={20} className="text-tc" />, value: '500+', label: 'Happy Clients' },
            { icon: <Star size={20} className="text-tc" />, value: '5.0★', label: 'Average Rating' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-tc-light rounded-lg flex items-center justify-center flex-shrink-0">
                {item.icon}
              </div>
              <div>
                <div className="font-serif text-xl text-stone">{item.value}</div>
                <div className="text-[12px] text-warm">{item.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-8 py-10">

        {/* ─── Featured Listings ─────────────────────────────── */}
        <section className="mb-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Live FMLS Data</div>
              <h2 className="font-serif text-3xl text-stone">Featured Listings</h2>
            </div>
            <button onClick={() => navigate('/search')} className="flex items-center gap-2 text-[13px] font-semibold text-tc hover:text-tc-2 border-none bg-none cursor-pointer">
              View All <ArrowRight size={15} />
            </button>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : featured.length === 0 ? (
            <div className="text-center py-12 text-warm">No featured listings at this time. <button className="text-tc underline cursor-pointer" onClick={() => navigate('/search')}>Browse all</button></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featured.map((listing) => (
                <motion.div key={listing.listingKey} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                  <ListingCard listing={listing} variant="featured" />
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* ─── Quick Actions ─────────────────────────────────── */}
        <section className="mb-14">
          <h2 className="font-serif text-3xl text-stone mb-6">What Are You Looking For?</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { emoji: '🔍', title: 'Buy a Home',       sub: 'Browse live MLS',   path: '/search' },
              { emoji: '💰', title: 'Sell Your Home',   sub: 'Free valuation',     path: '/valuation' },
              { emoji: '🗺️', title: 'Explore the Map',  sub: 'Interactive search', path: '/map' },
              { emoji: '🏗️', title: 'New Construction', sub: 'Builder communities',path: '/new-construction' },
              { emoji: '🚪', title: 'Open Houses',      sub: "This week's tours",  path: '/open-houses' },
              { emoji: '📊', title: 'Market Stats',     sub: 'Trends & data',      path: '/market-stats' },
              { emoji: '📍', title: 'Neighborhoods',    sub: 'Explore areas',      path: '/neighborhoods' },
              { emoji: '📖', title: "Buyer's Guide",    sub: 'Step-by-step',       path: '/buyer-guide' },
            ].map(item => (
              <button
                key={item.title}
                onClick={() => navigate(item.path)}
                className="group flex flex-col items-start gap-2 p-4 bg-white rounded-md border border-border hover:border-tc hover:shadow-md transition-all text-left cursor-pointer"
              >
                <div className="text-2xl">{item.emoji}</div>
                <div className="font-semibold text-[14px] text-stone group-hover:text-tc transition-colors">{item.title}</div>
                <div className="text-[11px] text-warm-2">{item.sub}</div>
                <ChevronRight size={13} className="text-warm-2 group-hover:text-tc mt-auto transition-colors" />
              </button>
            ))}
          </div>
        </section>

        {/* ─── Testimonials ──────────────────────────────────── */}
        {testimonials.length > 0 && (
          <section className="mb-14">
            <div className="text-[11px] font-bold tracking-[2px] uppercase text-tc mb-1">Client Reviews</div>
            <h2 className="font-serif text-3xl text-stone mb-6">What Clients Are Saying</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {testimonials.map(t => (
                <div key={t.id} className="bg-white rounded-md border border-border p-5 shadow-xs">
                  <div className="flex gap-0.5 mb-3 text-amber-400">
                    {'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}
                  </div>
                  <p className="text-[14px] text-stone leading-relaxed italic mb-4">"{t.reviewText.slice(0,180)}{t.reviewText.length > 180 ? '…' : ''}"</p>
                  <div className="flex items-center gap-3 pt-3 border-t border-border">
                    <div className="w-9 h-9 bg-tc-light rounded-full flex items-center justify-center font-bold text-tc text-sm">
                      {t.clientName.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-[13px] text-stone">{t.clientName}</div>
                      {t.clientLocation && <div className="text-[11px] text-warm-2">{t.clientLocation}</div>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Agent CTA ─────────────────────────────────────── */}
        <section className="bg-gradient-to-br from-stone to-stone-2 rounded-xl p-8 md:p-12 text-center relative overflow-hidden mb-14">
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
          <div className="relative">
            <div className="w-16 h-16 bg-tc rounded-xl flex items-center justify-center font-serif text-2xl text-white mx-auto mb-4 shadow-lg">SK</div>
            <h2 className="font-serif text-4xl text-white mb-3">Ready to Make Your Move?</h2>
            <p className="text-warm-3 text-[15px] mb-8 max-w-lg mx-auto">
              With 14+ years in Georgia real estate, Satish brings local expertise, live FMLS data,
              and white-glove service to every transaction.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button onClick={() => navigate('/contact')}
                className="px-8 py-4 bg-tc text-white font-bold text-[14px] rounded-[10px] border-none cursor-pointer shadow-[0_4px_16px_rgba(181,69,27,.35)] hover:bg-tc-2 transition-all">
                📞 Book a Free Consultation
              </button>
              <button onClick={() => navigate('/valuation')}
                className="px-8 py-4 bg-white/10 text-white font-bold text-[14px] rounded-[10px] border border-white/20 cursor-pointer hover:bg-white/20 transition-all">
                🏡 Get a Free Valuation
              </button>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
