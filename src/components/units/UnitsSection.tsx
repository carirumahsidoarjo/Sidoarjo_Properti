import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserAccessRole } from '@/lib/auth/canManage';
import { CreateUnitForm } from './CreateUnitForm';

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function UnitsSection({ projectId }: { projectId?: string }) {
  await connection();
  const supabase = await createClient();
  const { canManage } = await getUserAccessRole();

  const { data: projects } = await supabase
    .from('projects')
    .select('id, name')
    .order('name', { ascending: true });

  let unitsQuery = supabase
    .from('units')
    .select('id, project_id, unit_code, unit_type, land_area_m2, building_area_m2, price_idr, status, projects(name)')
    .order('created_at', { ascending: false });

  if (projectId) {
    unitsQuery = unitsQuery.eq('project_id', projectId);
  }

  const { data: units, error } = await unitsQuery;

  return (
    <div className="space-y-6">
      {canManage ? (
        <CreateUnitForm projects={projects ?? []} defaultProjectId={projectId} />
      ) : (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3 text-xs text-[#7B7267]">
          Mode lihat saja: Anda hanya dapat melihat daftar unit tanpa mengubah atau menambah data.
        </div>
      )}

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          Gagal memuat units: {error.message}
        </p>
      ) : !units || units.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-6 text-center text-sm text-[#7B7267]">
          Belum ada unit terdaftar untuk filter saat ini.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {units.map((unit) => {
            const linkedProject = Array.isArray(unit.projects)
              ? unit.projects[0]
              : unit.projects;
            return (
              <div
                key={unit.id}
                className="space-y-2 rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#26211B]">
                    {unit.unit_code} · {unit.unit_type}
                  </span>
                  <span className="rounded-full bg-[#F3EFE6] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#6B4E2E]">
                    {unit.status}
                  </span>
                </div>
                <p className="text-xs text-[#7B7267]">
                  Project: {linkedProject?.name ?? '-'}
                </p>
                <p className="text-xs text-[#4C453C]">
                  LT/LB: {unit.land_area_m2 ?? '-'} / {unit.building_area_m2 ?? '-'} m²
                </p>
                <p className="text-sm font-bold text-[#3D6B47]">
                  {formatRupiah(Number(unit.price_idr || 0))}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
