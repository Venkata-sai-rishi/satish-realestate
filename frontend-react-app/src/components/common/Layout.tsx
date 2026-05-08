// src/components/common/Layout.tsx

import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import FmlsFooter from './FmlsFooter';
import { useUIStore, useSavedProperties } from '@/store';
import { useIsMobile } from '@/hooks';

export default function Layout() {
  const { sidebarOpen, mobileSidebarOpen, setMobileSidebar } = useUIStore();
  const hydrateSaved = useSavedProperties((s) => s.hydrateFromServer);
  const isMobile = useIsMobile();
  const location = useLocation();

  useEffect(() => {
    void hydrateSaved();
  }, [hydrateSaved]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileSidebar(false);
  }, [location.pathname, setMobileSidebar]);

  const isMapPage = location.pathname === '/map';

  return (
    <div className="flex h-screen bg-sand overflow-hidden font-sans">
      {/* Mobile overlay */}
      {isMobile && mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-stone/40 z-[150] md:hidden"
          onClick={() => setMobileSidebar(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
          <Outlet />
          {!isMapPage && <FmlsFooter />}
        </main>
      </div>
    </div>
  );
}
