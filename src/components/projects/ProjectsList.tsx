import Link from 'next/link';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserAccessRole } from '@/lib/auth/canManage';
import { ProjectCardActions } from './ProjectCardActions';

export async function ProjectsList() {
  await connection();
  const supabase = await createClient();
  const { canManage } = await getUserAccessRole();

  const { data: projects, error } = await supabase
    .from('projects')
    .select('id, name, location, access_notes, developer_name, is_active, status, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <p className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
        Gagal memuat projects: {error.message}
      </p>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-6 text-center text-sm text-[#7B7267]">
        Belum ada data project terdaftar.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {projects.map((project) => {
        const currentStatus =
          project.status || (project.is_active === false ? 'sold' : 'active');
        const isSold = currentStatus === 'sold';

        return (
          <div
            key={project.id}
            className={`flex flex-col justify-between rounded-3xl border p-4 shadow-2xs sm:p-5 ${
              isSold
                ? 'border-[#DFD8CA] bg-[#FAF8F4]/90'
                : 'border-[#E5DFD3] bg-[#FFFFFF]'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-[#26211B]">{project.name}</h3>
                {isSold ? (
                  <span className="rounded-full bg-[#4E3824] px-3 py-0.5 text-[11px] font-bold tracking-wider text-white">
                    SOLD OUT
                  </span>
                ) : (
                  <span className="rounded-full bg-[#E7F2E9] px-2.5 py-0.5 text-[11px] font-semibold text-[#3D6B47]">
                    Aktif
                  </span>
                )}
              </div>
              <p className="text-xs text-[#7B7267]">{project.location}</p>
              {project.access_notes && (
                <p className="text-xs text-[#4C453C]">Akses: {project.access_notes}</p>
              )}
              {project.developer_name && (
                <p className="text-xs text-[#8F867A]">Developer: {project.developer_name}</p>
              )}
            </div>

            <div className="mt-4 space-y-3 border-t border-[#F0ECE3] pt-3">
              {canManage && (
                <ProjectCardActions
                  projectId={project.id}
                  projectName={project.name}
                  currentStatus={currentStatus}
                />
              )}

              <div className="flex justify-end">
                <Link
                  href={`/units?projectId=${project.id}`}
                  className="text-xs font-semibold text-[#6B4E2E] hover:underline"
                >
                  Kelola Unit →
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
