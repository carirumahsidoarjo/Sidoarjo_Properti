import { Suspense } from 'react';
import { BookingsSection } from '@/components/bookings/BookingsSection';

async function BookingsContent({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  const { customerId } = await searchParams;
  return <BookingsSection customerId={customerId} />;
}

export default function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 pt-5 sm:px-6">
      <div>
        <h1 className="text-xl font-bold text-[#26211B]">Bookings</h1>
        <p className="text-xs text-[#7B7267]">
          Pencatatan UTJ / booking kavling yang otomatis memperbarui status unit menjadi Booked atau Sold.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-3xl border border-[#E5DFD3] bg-white/70 p-4 text-xs text-[#7B7267]">
            Memuat data bookings...
          </div>
        }
      >
        <BookingsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
