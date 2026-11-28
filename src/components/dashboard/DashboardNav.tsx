'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Home,
  Users,
  CalendarCheck,
  Wallet,
  BadgePercent,
  Settings,
} from 'lucide-react';
import { LogoutButton } from './LogoutButton';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: Building2 },
  { href: '/units', label: 'Units', icon: Home },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/bookings', label: 'Bookings', icon: CalendarCheck },
  { href: '/payments', label: 'Payments', icon: Wallet },
  { href: '/commissions', label: 'Commissions', icon: BadgePercent },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <Link href="/dashboard" className="text-sm font-semibold tracking-wide text-white">
            NDALEM PRABU
          </Link>
        </div>

        <LogoutButton />
      </div>

      <nav
        aria-label="Navigasi Dashboard"
        className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
