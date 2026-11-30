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
    <main className="mx-auto max-w-5xl space-y-6 px-4 pt-5 sm:px-6">
      <div>
        <h1 className="text-xl font-bold text-[#26211B]">Units</h1>
        <p className="text-xs text-[#7B7267]">
          Kelola unit/kavling, luas tanah & bangunan, harga, serta status ketersediaan per project.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-3xl border border-[#E5DFD3] bg-white/70 p-4 text-xs text-[#7B7267]">
            Memuat data units...
          </div>
        }
      >
        <UnitsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
