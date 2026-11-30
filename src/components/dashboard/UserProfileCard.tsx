import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { ShieldCheck, Sparkles } from 'lucide-react';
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

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  const displayName = profile?.full_name || user.email || 'Pengguna';
  const roleLabel = profile?.role || 'agent';

  return (
    <section className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 p-5 shadow-lg">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
            <Sparkles className="h-3 w-3" />
            <span>NDALEM PRABU PROPERTI</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Halo, {displayName}
          </h2>
          <p className="text-xs text-slate-400">
            {profile?.email || user.email} · Pantau stok unit, progres project, dan transaksi tim secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {roleLabel}
          </span>
          <span
            className={`rounded-xl px-3 py-1.5 text-xs font-medium ${
              profile?.is_active === false
                ? 'border border-red-500/30 bg-red-500/10 text-red-400'
                : 'border border-slate-700/80 bg-slate-800/80 text-slate-300'
            }`}
          >
            {profile?.is_active === false ? 'Nonaktif' : 'Sesi Aktif'}
          </span>
        </div>
      </div>
    </section>
  );
}
