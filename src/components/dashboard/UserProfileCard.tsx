import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function UserProfileCard() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  const displayName = profile?.full_name || user.email || 'Pengguna';
  const roleLabel = profile?.role ?? 'no-profile-row';

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Akun Aktif
          </p>
          <p className="text-base font-semibold text-white">{displayName}</p>
          <p className="text-sm text-slate-400">{profile?.email || user.email}</p>
          {profileError && (
            <p className="mt-1 text-xs text-amber-400">
              Profile query note: {profileError.message}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium uppercase text-emerald-400">
            {roleLabel}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-xs ${
              profile?.is_active === false
                ? 'bg-red-500/10 text-red-400'
                : 'bg-slate-800 text-slate-300'
            }`}
          >
            {profile?.is_active === false ? 'Nonaktif' : 'Aktif'}
          </span>
        </div>
      </div>
    </div>
  );
}
