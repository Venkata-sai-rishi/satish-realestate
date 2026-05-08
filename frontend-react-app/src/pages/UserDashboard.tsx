// src/pages/UserDashboard.tsx

import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useUserStore } from '@/store/userStore';
import { useSavedProperties } from '@/store';
import { Heart, FileText, Home, Search, ArrowRight, Clock } from 'lucide-react';

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.28, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function UserDashboard() {
  const navigate   = useNavigate();
  const { user }   = useUserStore();
  const savedCount = useSavedProperties((s) => s.saved.length);

  const cards = [
    {
      icon: <Heart size={20} className="text-tc" />,
      label: 'Saved Homes',
      value: savedCount,
      sub: savedCount === 1 ? 'property saved' : 'properties saved',
      action: () => navigate('/saved'),
      cta: 'View Saved',
    },
    {
      icon: <FileText size={20} className="text-tc" />,
      label: 'My Contracts',
      value: 0,
      sub: 'pending documents',
      action: () => navigate('/dashboard/contracts'),
      cta: 'View Contracts',
    },
  ];

  const quickLinks = [
    { icon: <Search size={15} />, label: 'Search Listings', path: '/search' },
    { icon: <Home size={15} />, label: 'Home Valuation', path: '/valuation' },
    { icon: <Clock size={15} />, label: 'Open Houses', path: '/open-houses' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-sand p-6 md:p-8">
      <div className="max-w-3xl mx-auto">

        {/* Welcome */}
        <motion.div {...fade(0)} className="mb-8">
          <p className="text-[11px] font-semibold tracking-[2px] uppercase text-warm-2 mb-1">My Account</p>
          <h1 className="font-serif text-[32px] text-stone leading-tight">
            Welcome back, {user?.name?.split(' ')[0] ?? 'there'} 👋
          </h1>
          <p className="text-[13.5px] text-warm mt-1.5">
            Here's an overview of your activity with Satish Kurelly Real Estate.
          </p>
        </motion.div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {cards.map((card, i) => (
            <motion.div key={card.label} {...fade(0.06 + i * 0.06)}>
              <button
                onClick={card.action}
                className="w-full text-left bg-white border border-border rounded-[16px] p-6 hover:shadow-md hover:border-tc/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-[10px] bg-tc-light border border-tc-border flex items-center justify-center">
                    {card.icon}
                  </div>
                  <ArrowRight size={16} className="text-warm-3 group-hover:text-tc group-hover:translate-x-0.5 transition-all mt-1" />
                </div>
                <div className="font-serif text-[38px] text-stone leading-none mb-1">{card.value}</div>
                <div className="text-[12px] font-semibold text-warm uppercase tracking-[1.5px]">{card.sub}</div>
                <div className="mt-4 text-[13px] font-semibold text-tc">{card.cta} →</div>
              </button>
            </motion.div>
          ))}
        </div>

        {/* Quick links */}
        <motion.div {...fade(0.18)}>
          <h2 className="font-serif text-[18px] text-stone mb-3">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {quickLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className="flex items-center gap-2.5 bg-white border border-border rounded-[12px] px-4 py-3.5 text-[13px] font-semibold text-stone hover:bg-sand hover:border-tc/30 transition-all"
              >
                <span className="text-tc">{link.icon}</span>
                {link.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Account info */}
        <motion.div {...fade(0.24)} className="mt-8 bg-white border border-border rounded-[16px] p-6">
          <h2 className="font-serif text-[18px] text-stone mb-4">Account Details</h2>
          <div className="flex flex-col gap-3">
            {[
              { label: 'Name', value: user?.name },
              { label: 'Email', value: user?.email },
              { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                <span className="text-[12px] font-semibold text-warm uppercase tracking-[1.2px]">{row.label}</span>
                <span className="text-[13.5px] text-stone">{row.value ?? '—'}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
