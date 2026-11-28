import Link from 'next/link';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function ProjectsList() {
  await connection();
  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from('projects')
    .select('id, name, location, access_notes, developer_name, is_active, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <p className="rounded-lg border border-red-900/60 bg-red-950/40 p-3 text-xs text-red-300">
        Gagal memuat projects: {error.message}
      </p>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center text-sm text-slate-400">
        Belum ada data project. Tambahkan project pertama Anda di atas.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {projects.map((project) => (
        <div
          key={project.id}
          className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-4"
        >
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-white">{project.name}</h3>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                {project.is_active ? 'Aktif' : 'Arsip'}
              </span>
            </div>
            <p className="text-xs text-slate-400">{project.location}</p>
            {project.access_notes && (
              <p className="text-xs text-slate-300">Akses: {project.access_notes}</p>
            )}
            {project.developer_name && (
              <p className="text-xs text-slate-500">Developer: {project.developer_name}</p>
            )}
          </div>
          <div className="mt-4 pt-2 border-t border-slate-800/80 flex justify-end">
            <Link
              href={`/units?projectId=${project.id}`}
              className="text-xs font-medium text-emerald-400 hover:underline"
            >
              Kelola Unit →
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
