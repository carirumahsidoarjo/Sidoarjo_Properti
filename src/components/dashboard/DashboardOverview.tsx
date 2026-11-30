import Link from 'next/link';
import { connection } from 'next/server';
import {
  Building2,
  Home,
  CheckCircle2,
  Clock,
  BadgeDollarSign,
  Plus,
  ArrowUpRight,
  Users,
  CalendarCheck,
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

export async function DashboardOverview() {
  await connection();
  const supabase = await createClient();

  const [{ data: projects }, { data: units }] = await Promise.all([
    supabase
      .from('projects')
      .select('id, name, location, is_active, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('units')
      .select('id, project_id, unit_code, unit_type, price_idr, status'),
  ]);

  const totalProjects = projects?.length ?? 0;
  const activeProjects = projects?.filter((p) => p.is_active).length ?? 0;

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
      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Project</span>
            <Building2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{totalProjects}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            {activeProjects} project aktif dipasarkan
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Unit Available</span>
            <Home className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {availableUnits.length}
            <span className="text-sm font-normal text-slate-500"> / {totalUnits}</span>
          </p>
          <p className="mt-1 text-[11px] text-sky-400">Siap dipasarkan & survei</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Booked / Terjual</span>
            <CheckCircle2 className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {bookedOrReserved.length + soldUnits.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {bookedOrReserved.length} booking · {soldUnits.length} sold
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Nilai Stok Ready</span>
            <BadgeDollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-emerald-400 sm:text-2xl">
            {formatRupiahRingkas(availableInventoryValue)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Estimasi omzet unit tersedia</p>
        </div>
      </section>

      {/* Aksi Cepat */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Aksi Cepat
        </h3>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Link
            href="/projects"
            className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <span className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Tambah Project
            </span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          <Link
            href="/units"
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 text-xs font-semibold text-white transition hover:border-slate-700"
          >
            <span className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-sky-400" />
              Tambah Unit
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-400" />
          </Link>

          <Link
            href="/customers"
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 text-xs font-semibold text-white transition hover:border-slate-700"
          >
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-400" />
              Data Buyer
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-400" />
          </Link>

          <Link
            href="/bookings"
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 text-xs font-semibold text-white transition hover:border-slate-700"
          >
            <span className="flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-purple-400" />
              Input Booking
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-400" />
          </Link>
        </div>
      </section>

      {/* Ringkasan Project Terbaru */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Project & Stok Unit</h3>
            <p className="text-xs text-slate-400">
              Ringkasan ketersediaan kavling per lokasi perumahan
            </p>
          </div>
          <Link
            href="/projects"
            className="text-xs font-medium text-emerald-400 hover:underline"
          >
            Semua Project →
          </Link>
        </div>

        {recentProjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center">
            <p className="text-sm text-slate-300">Belum ada project terdaftar.</p>
            <p className="mt-1 text-xs text-slate-500">
              Mulai dengan menambahkan cluster atau lokasi perumahan pertama Anda.
            </p>
            <Link
              href="/projects"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950"
            >
              <Plus className="h-3.5 w-3.5" />
              Buat Project Pertama
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {recentProjects.map((project) => {
              const projectUnits = allUnits.filter((u) => u.project_id === project.id);
              const readyCount = projectUnits.filter(
                (u) => u.status === 'available'
              ).length;

              return (
                <Link
                  key={project.id}
                  href={`/units?projectId=${project.id}`}
                  className="group flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 transition hover:border-emerald-500/40"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white group-hover:text-emerald-400">
                      {project.name}
                    </p>
                    <p className="text-xs text-slate-400">{project.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                      <Clock className="h-3 w-3" />
                      {readyCount}/{projectUnits.length} Ready
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
