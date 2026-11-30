import { Suspense } from 'react';
import { connection } from 'next/server';
import { CreateProjectForm } from '@/components/projects/CreateProjectForm';
import { ProjectsList } from '@/components/projects/ProjectsList';
import { getUserAccessRole } from '@/lib/auth/canManage';

async function ProjectsContent() {
  await connection();
  const { canManage } = await getUserAccessRole();

  return (
    <div className="space-y-6">
      {canManage ? (
        <CreateProjectForm />
      ) : (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3 text-xs text-[#7B7267]">
          Mode lihat saja: hanya akun terdaftar dengan hak kelola yang dapat menambah, mengubah, atau menghapus project.
        </div>
      )}
      <ProjectsList />
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 pt-5 sm:px-6">
      <div>
        <h1 className="text-xl font-bold text-[#26211B]">Projects</h1>
        <p className="text-xs text-[#7B7267]">
          Kelola daftar proyek perumahan atau cluster beserta lokasi dan akses rute.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-32 animate-pulse rounded-3xl border border-[#E5DFD3] bg-white/70 p-4 text-xs text-[#7B7267]">
            Memuat daftar projects...
          </div>
        }
      >
        <ProjectsContent />
      </Suspense>
    </main>
  );
}
