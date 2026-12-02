import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileNavigation from './MobileNavigation';
import Header from './Header';

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas dark:bg-night">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <MobileNavigation open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className={`flex min-h-screen flex-col transition-all ${collapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 min-w-0">
          <Outlet />
        </main>
        <footer className="px-4 pb-6 text-center text-xs text-slate-500 dark:text-slate-400 sm:px-6 lg:px-8">
          Rivet uses connected business data to answer questions. Verify important financial or operational decisions against your source records.
        </footer>
      </div>
    </div>
  );
}
