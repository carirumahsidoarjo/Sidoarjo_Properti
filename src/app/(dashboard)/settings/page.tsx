import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

async function SettingsContent() {
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2 text-sm">
      <p>
        <span className="text-slate-400">Nama:</span>{' '}
        <span className="font-medium text-white">{profile?.full_name || '-'}</span>
      </p>
      <p>
        <span className="text-slate-400">Email:</span>{' '}
        <span className="text-white">{profile?.email || user.email}</span>
      </p>
      <p>
        <span className="text-slate-400">Role:</span>{' '}
        <span className="uppercase text-emerald-400">{profile?.role || 'agent'}</span>
      </p>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Settings</h1>
        <p className="text-xs text-slate-400">
          Pengaturan akun dan informasi profil pengguna NDALEM PRABU.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-28 animate-pulse rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs text-slate-400">
            Memuat pengaturan akun...
          </div>
        }
      >
        <SettingsContent />
      </Suspense>
    </main>
  );
}
