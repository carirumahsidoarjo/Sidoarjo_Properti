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
    <div className="space-y-2.5 rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-5 text-sm shadow-2xs">
      <p>
        <span className="text-[#7B7267]">Nama:</span>{' '}
        <span className="font-semibold text-[#26211B]">{profile?.full_name || '-'}</span>
      </p>
      <p>
        <span className="text-[#7B7267]">Email:</span>{' '}
        <span className="text-[#26211B]">{profile?.email || user.email}</span>
      </p>
      <p>
        <span className="text-[#7B7267]">Role:</span>{' '}
        <span className="rounded-full bg-[#F3EFE6] px-2.5 py-0.5 text-xs font-bold uppercase text-[#6B4E2E]">
          {profile?.role || 'agent'}
        </span>
      </p>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 pt-5 sm:px-6">
      <div>
        <h1 className="text-xl font-bold text-[#26211B]">Settings</h1>
        <p className="text-xs text-[#7B7267]">
          Pengaturan akun dan informasi profil pengguna NDALEM PRABU.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-28 animate-pulse rounded-3xl border border-[#E5DFD3] bg-white/70 p-4 text-xs text-[#7B7267]">
            Memuat pengaturan akun...
          </div>
        }
      >
        <SettingsContent />
      </Suspense>
    </main>
  );
}
