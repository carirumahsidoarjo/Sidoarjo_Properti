import { Suspense } from 'react';
import { UserProfileCard } from '@/components/dashboard/UserProfileCard';
import { DashboardOverview } from '@/components/dashboard/DashboardOverview';

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <Suspense
        fallback={
          <div className="h-28 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50 p-5 text-xs text-slate-400">
            Memuat profil pengguna...
          </div>
        }
      >
        <UserProfileCard />
      </Suspense>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
              />
            ))}
          </div>
        }
      >
        <DashboardOverview />
      </Suspense>
    </main>
  );
}
