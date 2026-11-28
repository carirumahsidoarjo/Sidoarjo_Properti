import { Suspense } from 'react';
import { connection } from 'next/server';
import { UserProfileCard } from '@/components/dashboard/UserProfileCard';

async function SyncTimestamp() {
  await connection();
  const renderedAt = Date.now();
  return <p className="text-xs text-slate-500">Sync timestamp: {renderedAt}</p>;
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">NDALEM PRABU Dashboard</h1>
          <Suspense
            fallback={<p className="text-xs text-slate-500">Syncing timestamp...</p>}
          >
            <SyncTimestamp />
          </Suspense>
        </div>

        <Suspense
          fallback={
            <div className="h-24 animate-pulse rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-sm text-slate-400">
              Memuat profil dan role pengguna...
            </div>
          }
        >
          <UserProfileCard />
        </Suspense>
      </div>
    </main>
  );
}
