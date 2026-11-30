import Link from 'next/link';
import { connection } from 'next/server';
import {
  Building2,
  Home,
  CheckCircle2,
  BadgeDollarSign,
  Plus,
  ArrowUpRight,
  Users,
  CalendarCheck,
  Wallet,
  BadgePercent,
  Settings,
  MapPin,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

function formatRupiahRingkas(amount: number) {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(0)} Jt`;
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

const MODULE_TILES = [
  { href: '/projects', label: 'Projects', icon: Building2, bg: 'bg-[#3D7A7A]' },
  { href: '/units', label: 'Units', icon: Home, bg: 'bg-[#C47A3A]' },
  { href: '/customers', label: 'Customers', icon: Users, bg: 'bg-[#B4657A]' },
  { href: '/bookings', label: 'Bookings', icon: CalendarCheck, bg: 'bg-[#5B6FA6]' },
  { href: '/payments', label: 'Payments', icon: Wallet, bg: 'bg-[#4C8458]' },
  { href: '/commissions', label: 'Komisi', icon: BadgePercent, bg: 'bg-[#8D6E63]' },
  { href: '/settings', label: 'Profil', icon: Settings, bg: 'bg-[#6D6A64]' },
  { href: '/dashboard', label: 'Ringkasan', icon: CheckCircle2, bg: 'bg-[#7A6238]' },
];

export async function DashboardOverview() {
  await connection();
  const supabase = await createClient();

  const [{ data: projects }, { data: units }] = await Promise.all([
    supabase
      .from('projects')
      .select('id, name, location, is_active, status, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('units')
      .select('id, project_id, unit_code, unit_type, price_idr, status'),
  ]);

  const totalProjects = projects?.length ?? 0;
  const soldProjectsCount =
    projects?.filter((p) => p.status === 'sold' || p.is_active === false).length ?? 0;
  const activeProjects = totalProjects - soldProjectsCount;

  const allUnits = units ?? [];
  const totalUnits = allUnits.length;
  const availableUnits = allUnits.filter((u) => u.status === 'available');
  const bookedOrReserved = allUnits.filter(
    (u) => u.status === 'booked' || u.status === 'reserved'
  );
  const soldUnits = allUnits.filter((u) => u.status === 'sold');

  const availableInventoryValue = availableUnits.reduce(
    (acc, item) => acc + Number(item.price_idr || 0),
    0
  );

  const recentProjects = (projects ?? []).slice(0, 4);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5">
        <div className="mb-3.5 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#26211B]">Menu Utama</h3>
          <span className="text-[11px] text-[#7B7267]">Akses modul cepat</span>
        </div>

        <div className="grid grid-cols-4 gap-3 sm:gap-4">
          {MODULE_TILES.map(({ href, label, icon: Icon, bg }) => (
            <Link
              key={label}
              href={href}
              className="group flex flex-col items-center gap-1.5 rounded-2xl p-1.5 text-center transition hover:bg-[#FAF8F4]"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${bg} text-white shadow-xs transition-transform group-hover:-translate-y-0.5 sm:h-13 sm:w-13`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="line-clamp-1 text-[11px] font-medium text-[#3B342C] sm:text-xs">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[#7B7267]">
            <span className="text-xs font-medium">Total Project</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E6F0EF] text-[#3D7A7A]">
              <Building2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-[#26211B]">{totalProjects}</p>
          <p className="mt-1 text-[11px] text-[#7B7267]">
            {activeProjects} aktif · {soldProjectsCount} sold
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[#7B7267]">
            <span className="text-xs font-medium">Unit Available</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F7ECE2] text-[#C47A3A]">
              <Home className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-[#26211B]">
            {availableUnits.length}
            <span className="text-sm font-normal text-[#8F867A]"> / {totalUnits}</span>
          </p>
          <p className="mt-1 text-[11px] font-medium text-[#C47A3A]">Siap dipasarkan</p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[#7B7267]">
            <span className="text-xs font-medium">Booked / Sold</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E9EDF7] text-[#5B6FA6]">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-[#26211B]">
            {bookedOrReserved.length + soldUnits.length}
          </p>
          <p className="mt-1 text-[11px] text-[#7B7267]">
            {bookedOrReserved.length} booking · {soldUnits.length} sold
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[#7B7267]">
            <span className="text-xs font-medium">Nilai Stok Ready</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E7F2E9] text-[#4C8458]">
              <BadgeDollarSign className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-[#3D6B47] sm:text-2xl">
            {formatRupiahRingkas(availableInventoryValue)}
          </p>
          <p className="mt-1 text-[11px] text-[#7B7267]">Valuasi unit tersedia</p>
        </div>
      </section>

      <section className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#26211B]">Agenda & Aksi Cepat</h3>
          <span className="rounded-full bg-[#F3EFE6] px-2.5 py-0.5 text-[11px] font-medium text-[#6B5742]">
            {availableUnits.length} unit ready
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Link
            href="/projects"
            className="flex items-center justify-between rounded-2xl border border-[#E8E2D5] bg-[#FAF8F4] px-4 py-3 text-xs font-semibold text-[#26211B] transition hover:border-[#C9B99F] hover:bg-[#F3EFE6]"
          >
            <span className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#4E3824] text-white">
                <Plus className="h-4 w-4" />
              </span>
              Tambah Project / Cluster Baru
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#7B7267]" />
          </Link>

          <Link
            href="/units"
            className="flex items-center justify-between rounded-2xl border border-[#E8E2D5] bg-[#FAF8F4] px-4 py-3 text-xs font-semibold text-[#26211B] transition hover:border-[#C9B99F] hover:bg-[#F3EFE6]"
          >
            <span className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#C47A3A] text-white">
                <Plus className="h-4 w-4" />
              </span>
              Input Unit / Kavling & Harga
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#7B7267]" />
          </Link>
        </div>
      </section>

      <section className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#26211B]">Project & Stok Unit</h3>
            <p className="text-xs text-[#7B7267]">
              Klik project untuk melihat dan memperbarui unit kavling
            </p>
          </div>
          <Link
            href="/projects"
            className="text-xs font-semibold text-[#6B4E2E] hover:underline"
          >
            Lihat semua →
          </Link>
        </div>

        {recentProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DDD5C7] bg-[#FAF8F4] p-6 text-center">
            <p className="text-sm font-medium text-[#26211B]">Belum ada project terdaftar.</p>
            <p className="mt-1 text-xs text-[#7B7267]">
              Tambahkan cluster atau lokasi perumahan pertama untuk mulai mengelola stok unit.
            </p>
            <Link
              href="/projects"
              className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#4E3824] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Buat Project Pertama
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {recentProjects.map((project) => {
              const isProjectSold =
                project.status === 'sold' || project.is_active === false;
              const projectUnits = allUnits.filter((u) => u.project_id === project.id);
              const readyCount = projectUnits.filter(
                (u) => u.status === 'available'
              ).length;

              return (
                <Link
                  key={project.id}
                  href={`/units?projectId=${project.id}`}
                  className="group flex items-center justify-between rounded-2xl border border-[#ECE7DD] bg-[#FAF8F4] p-4 transition hover:border-[#C5B399] hover:bg-[#FFFFFF]"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#26211B] group-hover:text-[#6B4E2E]">
                      {project.name}
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs text-[#7B7267]">
                      <MapPin className="h-3 w-3 text-[#C47A3A]" />
                      {project.location}
                    </p>
                  </div>
                  {isProjectSold ? (
                    <span className="rounded-full bg-[#4E3824] px-3 py-1 text-xs font-bold text-white">
                      SOLD OUT
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#E7F2E9] px-3 py-1 text-xs font-semibold text-[#3D6B47]">
                      {readyCount}/{projectUnits.length} Ready
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
