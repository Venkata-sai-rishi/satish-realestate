// src/components/admin/AdminLayout.tsx

import { useEffect } from 'react';
import { Outlet, useNavigate, NavLink } from 'react-router-dom';
import { useAdminStore } from '@/store';
import { LogOut, LayoutDashboard, Users, Home, Star, MessageSquare, MapPin, School, Building, BookOpen, BarChart2, Settings, CalendarCheck, FileCheck, RefreshCcw } from 'lucide-react';
import clsx from 'clsx';

const adminNav = [
  { icon: <LayoutDashboard size={16} />, label: 'Dashboard',    path: '/admin' },
  { icon: <Users size={16} />,           label: 'Leads',        path: '/admin/leads' },
  { icon: <FileCheck size={16} />,       label: 'Valuations',   path: '/admin/valuations' },
  { icon: <CalendarCheck size={16} />,   label: 'Appointments', path: '/admin/appointments' },
  { icon: <Star size={16} />,            label: 'Featured',     path: '/admin/featured' },
  { icon: <MessageSquare size={16} />,   label: 'Testimonials', path: '/admin/testimonials' },
  { icon: <MapPin size={16} />,          label: 'Neighborhoods',path: '/admin/neighborhoods' },
  { icon: <School size={16} />,          label: 'Schools',      path: '/admin/schools' },
  { icon: <Building size={16} />,        label: 'Communities',  path: '/admin/communities' },
  { icon: <BookOpen size={16} />,        label: 'Blog',         path: '/admin/blog' },
  { icon: <BarChart2 size={16} />,       label: 'Market Rpts',  path: '/admin/market-reports' },
  { icon: <RefreshCcw size={16} />,      label: 'Bridge Sync',  path: '/admin/bridge-sync' },
  { icon: <Settings size={16} />,        label: 'Settings',     path: '/admin/settings' },
];

export default function AdminLayout() {
  const { admin, clearAuth, isLoggedIn } = useAdminStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoggedIn()) navigate('/admin/login');
  }, [isLoggedIn, navigate]);

  const handleLogout = () => { clearAuth(); navigate('/admin/login'); };

  return (
    <div className="flex h-screen bg-[#f5f0ea] font-sans overflow-hidden">
      {/* Admin sidebar */}
      <aside className="w-56 bg-stone flex flex-col h-screen flex-shrink-0">
        <div className="h-[60px] px-4 flex items-center gap-2 border-b border-white/10">
          <div className="w-8 h-8 bg-tc rounded-lg flex items-center justify-center font-serif text-sm text-white">SK</div>
          <div className="text-white text-[13px] font-semibold">Admin Panel</div>
        </div>

        <nav className="flex-1 overflow-y-auto py-2 scrollbar-hide">
          {adminNav.map(item => (
            <NavLink key={item.path} to={item.path} end={item.path === '/admin'}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium transition-all',
                isActive ? 'bg-white/15 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'
              )}>
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white text-[12px] font-semibold">{admin?.name || 'Admin'}</div>
              <div className="text-white/40 text-[10px]">{admin?.role}</div>
            </div>
            <button onClick={handleLogout} className="text-white/50 hover:text-white cursor-pointer bg-none border-none p-1.5 rounded hover:bg-white/10 transition-all">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-[60px] bg-white border-b border-border flex items-center px-6">
          <div className="font-serif text-[20px] text-stone">Satish Kurelly · Admin</div>
          <div className="ml-auto flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener noreferrer" className="text-[12px] text-tc hover:underline flex items-center gap-1">
              <Home size={13} /> View Site
            </a>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
