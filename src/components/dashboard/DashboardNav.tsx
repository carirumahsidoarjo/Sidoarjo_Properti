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
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    tileBg: 'bg-[#7A6238] text-white',
  },
  {
    href: '/projects',
    label: 'Projects',
    icon: Building2,
    tileBg: 'bg-[#3D7A7A] text-white',
  },
  {
    href: '/units',
    label: 'Units',
    icon: Home,
    tileBg: 'bg-[#C47A3A] text-white',
  },
  {
    href: '/customers',
    label: 'Customers',
    icon: Users,
    tileBg: 'bg-[#B4657A] text-white',
  },
  {
    href: '/bookings',
    label: 'Bookings',
    icon: CalendarCheck,
    tileBg: 'bg-[#5B6FA6] text-white',
  },
  {
    href: '/payments',
    label: 'Payments',
    icon: Wallet,
    tileBg: 'bg-[#4C8458] text-white',
  },
  {
    href: '/commissions',
    label: 'Commissions',
    icon: BadgePercent,
    tileBg: 'bg-[#8D6E63] text-white',
  },
  {
    href: '/settings',
    label: 'Settings',
    icon: Settings,
    tileBg: 'bg-[#6D6A64] text-white',
  },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-[#EAE5DC] bg-[#FAF8F4]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#4E3824] text-xs font-bold text-[#FBF9F5] shadow-2xs">
            NP
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-[#26211B]">
              NDALEM PRABU PROPERTI
            </span>
            <span className="block text-[10px] font-medium text-[#7B7267]">
              Property & Sales Workspace
            </span>
          </div>
        </Link>

        <LogoutButton />
      </div>

      <nav
        aria-label="Navigasi Dashboard"
        className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pb-3 pt-0.5 sm:px-6"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon, tileBg }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`group inline-flex shrink-0 items-center gap-2 rounded-2xl px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'border border-[#4E3824]/25 bg-[#FFFFFF] text-[#26211B] shadow-xs ring-1 ring-[#4E3824]/10'
                  : 'border border-[#EAE5DC] bg-[#FFFFFF]/75 text-[#5D554B] hover:border-[#D6CFC2] hover:bg-[#FFFFFF] hover:text-[#26211B]'
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-lg ${tileBg} transition-transform group-hover:scale-105`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
