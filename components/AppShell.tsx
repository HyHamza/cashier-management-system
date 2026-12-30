'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { SessionUser } from '@/lib/auth';

type NavItem = { href: string; label: string; icon: string };

const BASE_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { href: '/pos', label: 'POS Billing', icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z' },
  { href: '/products', label: 'Products', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
  { href: '/categories', label: 'Categories', icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z' },
  { href: '/customers', label: 'Customers', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
  { href: '/sales', label: 'Sales History', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { href: '/reports', label: 'SQL Reports', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  { href: '/erd', label: 'SQL Schema / ERD', icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4' },
];

const ADMIN_NAV: NavItem = {
  href: '/cashiers',
  label: 'Cashiers & Roles',
  icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
};

function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-11 h-11 rounded-xl bg-[#1976d2] flex items-center justify-center shrink-0 shadow-sm">
        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 14l2 2 4-4m-6 8h6a2 2 0 002-2V6a2 2 0 00-2-2H9a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="font-bold text-[15px] text-white tracking-tight">Cashier Management</div>
        <div className="text-[12px] text-[#b5d5f4]">DBMS Final Project</div>
      </div>
    </div>
  );
}

export default function AppShell({
  user,
  demoMode,
  children,
}: {
  user: SessionUser | null;
  demoMode: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isPublic = pathname === '/' || pathname === '/login';

  /* ---------- Public Layout (Landing & Login) ---------- */
  if (isPublic || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#f4f8fc]">
        <header className="no-print bg-[#0c2948] text-white">
          <div className="max-w-7xl mx-auto px-5 py-3.5 flex items-center justify-between gap-4">
            <Link href="/" className="hover:opacity-95 transition">
              <BrandMark />
            </Link>
            <div className="flex items-center gap-3">
              {user ? (
                <Link href="/dashboard" className="btn btn-outline-light text-sm !px-4 !py-2">
                  Open dashboard ↗
                </Link>
              ) : (
                <Link href={pathname === '/login' ? '/' : '/login'} className="btn btn-outline-light text-sm !px-4 !py-2">
                  {pathname === '/login' ? '← Back home' : 'Open dashboard ↗'}
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1">
          {demoMode && (
            <div className="no-print max-w-7xl mx-auto px-5 pt-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-900 px-4 py-2.5 text-sm">
                Demo mode active: SQLite seed database chal raha hai. TiDB/MySQL ke liye <code>.env.local</code> configure karein.
              </div>
            </div>
          )}
          {children}
        </main>

        <footer className="no-print bg-[#0c2948] text-white mt-auto">
          <div className="max-w-7xl mx-auto px-5 py-5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <span className="font-semibold">Cashier Management System</span>
            <span className="text-[#b5d5f4]">DBMS Academic Project · Next.js + MySQL / TiDB</span>
          </div>
        </footer>
      </div>
    );
  }

  /* ---------- Authenticated App Shell (Unified Deep-Navy Sidebar) ---------- */
  const navItems = user.role === 'admin' ? [...BASE_NAV, ADMIN_NAV] : BASE_NAV;
  const activeItem = navItems.find((n) => pathname === n.href || (n.href !== '/dashboard' && pathname.startsWith(n.href)));

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-white/10">
        <Link href="/" onClick={() => setDrawerOpen(false)}>
          <BrandMark />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#b5d5f4]/70">
          Navigation
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition ${
                isActive
                  ? 'bg-[#1976d2] text-white shadow-sm'
                  : 'text-[#d6e6f7] hover:bg-white/10 hover:text-white'
              }`}
            >
              <svg className="w-[18px] h-[18px] shrink-0 opacity-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
              </svg>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-white truncate">{user.name}</div>
              <div className="text-[11px] text-[#b5d5f4] capitalize">{user.role} account</div>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#1976d2]/30 text-[#cfe5ff]">
              {user.role}
            </span>
          </div>
          <form action="/api/logout" method="post" className="mt-3">
            <button
              type="submit"
              className="w-full py-1.5 rounded-lg text-[13px] font-semibold text-[#e2effd] bg-white/10 hover:bg-white/20 transition"
            >
              Logout
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f8fc]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0c2948] z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#071e36]/60" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] bg-[#0c2948] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="no-print sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#dbe7f3]">
          <div className="px-4 md:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-[#dbe7f3] text-[#102b49] hover:bg-[#e6f0fb]"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="min-w-0">
                <div className="text-[15px] font-bold text-[#102b49] truncate">
                  {activeItem?.label || 'Cashier Management System'}
                </div>
                <div className="text-[12px] text-[#526b83] hidden sm:block">
                  Store Control Center · Connected to TiDB / MySQL
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {pathname !== '/pos' && (
                <Link href="/pos" className="btn btn-primary !py-2 !px-3.5 text-[13px]">
                  + New Bill
                </Link>
              )}
              <Link href="/" className="btn !py-2 !px-3 text-[13px] hidden sm:inline-flex">
                Site ↗
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 md:px-6 py-6 max-w-[1400px] w-full mx-auto">
          {demoMode && (
            <div className="no-print mb-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 px-4 py-2.5 text-sm">
              Demo mode active: SQLite seed database chal raha hai. MySQL ke liye <code>.env.local</code> set karein.
            </div>
          )}
          {children}
        </main>

        <footer className="no-print px-6 py-4 border-t border-[#dbe7f3] text-[12px] text-[#526b83] flex flex-wrap items-center justify-between gap-2">
          <span>Cashier Management System · DBMS Final Project</span>
          <span>Next.js + MySQL / TiDB</span>
        </footer>
      </div>
    </div>
  );
}
