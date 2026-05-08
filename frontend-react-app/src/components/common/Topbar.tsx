// src/components/common/Topbar.tsx

import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useUIStore, useSavedProperties } from '@/store';
import { useUserStore } from '@/store/userStore';
import { useIsMobile } from '@/hooks';
import { Heart, Menu, Search, LogOut, LayoutDashboard, FileText } from 'lucide-react';
import AuthModal from './AuthModal';

const pageTitles: Record<string, { sub: string; main: string }> = {
  '/':                    { sub: 'Georgia Real Estate',  main: 'Home' },
  '/search':              { sub: 'Live MLS · FMLS',      main: 'Search Listings' },
  '/sold':                { sub: 'Closed Sales · FMLS',  main: 'Recently Sold' },
  '/map':                 { sub: 'Interactive',           main: 'Property Map' },
  '/open-houses':         { sub: 'This Week · FMLS',     main: 'Open Houses' },
  '/valuation':           { sub: 'Free CMA',             main: 'Home Valuation' },
  '/mortgage-calculator': { sub: 'Financial Tools',      main: 'Mortgage Calculator' },
  '/rent-vs-buy':         { sub: 'Financial Tools',      main: 'Rent vs Buy' },
  '/closing-costs':       { sub: 'Financial Tools',      main: 'Closing Costs' },
  '/new-construction':    { sub: 'Forsyth County',       main: 'New Construction' },
  '/neighborhoods':       { sub: 'Georgia Living',       main: 'Neighborhoods' },
  '/market-stats':        { sub: 'Live Data · FMLS',     main: 'Market Statistics' },
  '/schools':             { sub: 'Forsyth County',       main: 'School Finder' },
  '/buyer-guide':         { sub: 'Resources',            main: "Buyer's Guide" },
  '/seller-guide':        { sub: 'Resources',            main: "Seller's Guide" },
  '/about':               { sub: 'About Satish',         main: 'About' },
  '/contact':             { sub: 'Get In Touch',         main: 'Contact Satish' },
  '/blog':                { sub: 'Real Estate Insights', main: 'Blog' },
  '/saved':               { sub: 'Your Favorites',       main: 'Saved Homes' },
  '/dashboard':           { sub: 'My Account',           main: 'Dashboard' },
  '/dashboard/contracts': { sub: 'My Account',           main: 'Contracts' },
};

export default function Topbar() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { setMobileSidebar, mobileSidebarOpen } = useUIStore();
  const savedCount = useSavedProperties((s) => s.saved.length);
  const isMobile   = useIsMobile();
  const [search, setSearch]             = useState('');
  const [authOpen, setAuthOpen]         = useState(false);
  const [authMode, setAuthMode]         = useState<'login' | 'signup'>('signup');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const { user, logout, isLoggedIn } = useUserStore();
  const loggedIn = isLoggedIn();

  const titleInfo = pageTitles[location.pathname] || { sub: 'Georgia Real Estate', main: 'Satish Kurelly' };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && search.trim()) {
      navigate(`/search?city=${encodeURIComponent(search.trim())}`);
      setSearch('');
    }
  };

  const openAuth = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  return (
    <>
      <header className="h-[62px] bg-white border-b border-border flex items-center px-7 gap-3.5 flex-shrink-0 z-50">
        {isMobile && (
          <button
            className="text-warm text-lg bg-none border-none cursor-pointer p-1"
            onClick={() => setMobileSidebar(!mobileSidebarOpen)}
          >
            <Menu size={20} />
          </button>
        )}

        {/* Breadcrumb */}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-semibold tracking-[2px] uppercase text-warm-2 mb-0.5">{titleInfo.sub}</div>
          <div className="font-serif text-[19px] text-stone truncate">{titleInfo.main}</div>
        </div>

        {/* Search */}
        {!isMobile && (
          <div className="flex items-center gap-2 bg-sand border border-border rounded-md px-3.5 py-2 min-w-[240px] focus-within:border-tc focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(181,69,27,.09)] transition-all">
            <Search size={13} className="text-warm-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearch}
              placeholder="Search city, ZIP, address…"
              className="bg-transparent border-none text-[13px] text-stone outline-none w-full placeholder:text-warm-3 font-sans"
            />
          </div>
        )}

        {/* Saved count */}
        {savedCount > 0 && (
          <button
            onClick={() => navigate('/saved')}
            className="relative p-2 text-warm hover:text-tc transition-colors"
          >
            <Heart size={18} />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-tc text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {savedCount}
            </span>
          </button>
        )}

        {!isMobile && <div className="w-px h-[22px] bg-border" />}

        {/* Auth area */}
        {loggedIn ? (
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen((v) => !v)}
              className="flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-sand hover:bg-white hover:border-tc/40 transition-all text-[13px] font-semibold text-stone"
            >
              <div className="w-6 h-6 rounded-full bg-tc text-white flex items-center justify-center text-[10px] font-bold uppercase flex-shrink-0">
                {user?.name?.charAt(0) ?? 'U'}
              </div>
              <span className="hidden sm:inline max-w-[80px] truncate">{user?.name}</span>
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-[50]" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-[200px] bg-white border border-border rounded-[12px] shadow-md overflow-hidden z-[51] py-1.5">
                  <button
                    onClick={() => { navigate('/dashboard'); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-stone hover:bg-sand transition-colors"
                  >
                    <LayoutDashboard size={14} className="text-warm" />
                    Dashboard
                  </button>
                  <button
                    onClick={() => { navigate('/dashboard/contracts'); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-stone hover:bg-sand transition-colors"
                  >
                    <FileText size={14} className="text-warm" />
                    My Contracts
                  </button>
                  <div className="my-1.5 border-t border-border" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-warm hover:text-stone hover:bg-sand transition-colors"
                  >
                    <LogOut size={14} />
                    Log Out
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => openAuth('login')}
              className="px-4 py-[9px] text-[13px] font-semibold text-stone border border-border rounded-md bg-white hover:bg-sand hover:border-tc/40 transition-all whitespace-nowrap"
            >
              Log In
            </button>
            <button
              onClick={() => openAuth('signup')}
              className="flex items-center gap-1.5 px-5 py-[9px] bg-tc text-white rounded-md text-[13px] font-semibold cursor-pointer border-none transition-all shadow-[0_2px_8px_rgba(181,69,27,.22)] hover:bg-tc-2 hover:shadow-[0_4px_14px_rgba(181,69,27,.3)] whitespace-nowrap"
            >
              Get Started
            </button>
          </div>
        )}
      </header>

      <AuthModal isOpen={authOpen} initialMode={authMode} onClose={() => setAuthOpen(false)} />
    </>
  );
}
