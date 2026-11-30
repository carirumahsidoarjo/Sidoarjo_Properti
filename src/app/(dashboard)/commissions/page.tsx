import { Suspense } from 'react';
import { CommissionsSection } from '@/components/commissions/CommissionsSection';

export default function CommissionsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 pt-5 sm:px-6">
      <div>
        <h1 className="text-xl font-bold text-[#26211B]">Commissions</h1>
        <p className="text-xs text-[#7B7267]">
          Perhitungan otomatis fee marketing per transaksi dan pemantauan status pencairan komisi.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-3xl border border-[#E5DFD3] bg-white/70 p-4 text-xs text-[#7B7267]">
            Memuat data komisi...
          </div>
        }
      >
        <CommissionsSection />
      </Suspense>
    </main>
  );
}
