import { Suspense } from 'react';
import { UnitsSection } from '@/components/units/UnitsSection';

async function UnitsContent({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const { projectId } = await searchParams;
  return <UnitsSection projectId={projectId} />;
}

export default function UnitsPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Units</h1>
        <p className="text-xs text-slate-400">
          Kelola unit/kavling, luas tanah & bangunan, harga, serta status ketersediaan per project.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs text-slate-400">
            Memuat data units...
          </div>
        }
      >
        <UnitsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
