import { Suspense } from 'react';
import { CreateProjectForm } from '@/components/projects/CreateProjectForm';
import { ProjectsList } from '@/components/projects/ProjectsList';

export default function ProjectsPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Projects</h1>
        <p className="text-xs text-slate-400">
          Kelola daftar proyek perumahan atau cluster beserta lokasi dan akses rute.
        </p>
      </div>

      <CreateProjectForm />

      <Suspense
        fallback={
          <div className="h-32 animate-pulse rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs text-slate-400">
            Memuat daftar projects...
          </div>
        }
      >
        <ProjectsList />
      </Suspense>
    </main>
  );
}
