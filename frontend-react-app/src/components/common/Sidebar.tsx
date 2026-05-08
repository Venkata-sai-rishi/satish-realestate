// src/components/common/Sidebar.tsx

import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/store';
import { useIsMobile } from '@/hooks';
import clsx from 'clsx';

const navGroups = [
  {
    label: 'Main',
    items: [
      { icon: '🏡', label: 'Home',           path: '/' },
      { icon: '🔍', label: 'Search Listings', path: '/search' },
      { icon: '✅', label: 'Recently Sold',   path: '/sold' },
      { icon: '🗺️', label: 'Property Map',    path: '/map' },
      { icon: '🚪', label: 'Open Houses',     path: '/open-houses' },
    ],
  },
  {
    label: 'Financial Tools',
    items: [
      { icon: '💰', label: 'Home Valuation',   path: '/valuation' },
      { icon: '🧮', label: 'Mortgage Calc',    path: '/mortgage-calculator' },
      { icon: '⚖️', label: 'Rent vs Buy',      path: '/rent-vs-buy' },
      { icon: '📋', label: 'Closing Costs',    path: '/closing-costs' },
    ],
  },
  {
    label: 'Explore Georgia',
    items: [
      { icon: '🏗️', label: 'New Construction', path: '/new-construction' },
      { icon: '📍', label: 'Neighborhoods',    path: '/neighborhoods' },
      { icon: '📊', label: 'Market Stats',     path: '/market-stats' },
      { icon: '🏫', label: 'School Finder',    path: '/schools' },
      { icon: '📖', label: "Buyer's Guide",    path: '/buyer-guide' },
      { icon: '🏢', label: 'Commercial',       path: '/commercial' },
      { icon: '🏷️', label: "Seller's Guide",   path: '/seller-guide' },
    ],
  },
  {
    label: 'Connect',
    items: [
      { icon: '❤️', label: 'Saved Homes',    path: '/saved' },
      { icon: '👤', label: 'About',          path: '/about' },
      { icon: '✉️', label: 'Contact Satish', path: '/contact' },
    ],
  },
];

export default function Sidebar() {
  const { sidebarOpen, mobileSidebarOpen, toggleSidebar } = useUIStore();
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const collapsed = !isMobile && !sidebarOpen;
  const mobileVisible = isMobile && mobileSidebarOpen;

  return (
    <aside
      className={clsx(
        'flex-shrink-0 bg-white border-r border-border flex flex-col h-screen transition-all duration-300 relative z-[200]',
        isMobile
          ? clsx('fixed top-0 left-0 w-[268px]', mobileVisible ? 'translate-x-0' : '-translate-x-full')
          : clsx(collapsed ? 'w-16' : 'w-[268px]')
      )}
      style={{ transition: 'width 0.3s ease, transform 0.3s ease' }}
    >
      {/* Header */}
      <div className="h-[62px] px-[18px] flex items-center gap-3 border-b border-border flex-shrink-0">
        <div
          className="w-9 h-9 bg-tc rounded-[10px] flex items-center justify-center font-serif text-[15px] text-white flex-shrink-0 cursor-pointer shadow-[0_3px_10px_rgba(181,69,27,.25)]"
          onClick={() => navigate('/')}
        >
          SK
        </div>
        {!collapsed && (
          <div className="overflow-hidden whitespace-nowrap">
            <div className="font-serif text-base text-stone leading-tight">Satish Kurelly</div>
            <div className="text-[10px] font-medium text-warm-2 tracking-[1px] uppercase mt-0.5">Georgia Realtor</div>
          </div>
        )}
      </div>

      {/* Collapse toggle (desktop only) */}
      {!isMobile && (
        <button
          onClick={toggleSidebar}
          className="absolute -right-[11px] top-[18px] w-[22px] h-[22px] bg-white border border-border rounded-full flex items-center justify-center text-[9px] text-warm-2 z-10 shadow-sm hover:bg-tc hover:text-white hover:border-tc transition-all"
        >
          {sidebarOpen ? '◀' : '▶'}
        </button>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 scrollbar-hide">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className={clsx(
              'px-[18px] py-[18px] pb-[5px] text-[10px] font-semibold tracking-[2.5px] uppercase text-warm-3 whitespace-nowrap overflow-hidden transition-opacity',
              collapsed && 'opacity-0'
            )}>
              {group.label}
            </div>
            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-[10px] px-[14px] py-[9px] border-none bg-none w-[calc(100%-10px)] mx-[5px] my-[1px] text-left rounded-[8px] cursor-pointer transition-all text-[13px] font-medium',
                    isActive
                      ? 'bg-tc-light text-tc font-semibold'
                      : 'text-warm hover:bg-sand hover:text-stone'
                  )
                }
              >
                <span className="text-[15px] flex-shrink-0 w-5 text-center">{item.icon}</span>
                {!collapsed && (
                  <span className="overflow-hidden whitespace-nowrap">{item.label}</span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer agent card */}
      <div className="p-[14px] border-t border-border flex-shrink-0">
        <div
          className="flex items-center gap-[10px] p-2 rounded-md cursor-pointer hover:bg-sand transition-colors overflow-hidden"
          onClick={() => navigate('/contact')}
        >
          <div className="w-[34px] h-[34px] bg-gradient-to-br from-tc to-tc-3 rounded-full flex items-center justify-center font-serif text-[14px] text-white flex-shrink-0 relative">
            SK
            <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border-[1.5px] border-white" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden whitespace-nowrap">
              <div className="text-[13px] font-semibold text-stone">Satish Kurelly</div>
              <div className="text-[10px] text-warm-2">GA Licensed · FMLS</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
