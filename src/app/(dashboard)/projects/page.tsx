import { Suspense } from 'react';
import { CreateProjectForm } from '@/components/projects/CreateProjectForm';
import { ProjectsList } from '@/components/projects/ProjectsList';

export default function ProjectsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 pt-5 sm:px-6">
      <div>
        <h1 className="text-xl font-bold text-[#26211B]">Projects</h1>
        <p className="text-xs text-[#7B7267]">
          Kelola daftar proyek perumahan atau cluster beserta lokasi dan akses rute.
        </p>
      </div>

      <CreateProjectForm />

      <Suspense
        fallback={
          <div className="h-32 animate-pulse rounded-3xl border border-[#E5DFD3] bg-white/70 p-4 text-xs text-[#7B7267]">
            Memuat daftar projects...
          </div>
        }
      >
        <ProjectsList />
      </Suspense>
    </main>
  );
}
