import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { Bell, ShieldCheck, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { PropertyBrandLogo } from '@/components/brand/PropertyBrandLogo';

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
    .select('id, username, full_name, email, phone, role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  const metaUsername =
    typeof user.user_metadata?.username === 'string'
      ? user.user_metadata.username.trim()
      : '';
  const emailPrefix = user.email ? user.email.split('@')[0] : '';
  const activeUsername =
    profile?.username?.trim() || metaUsername || emailPrefix || 'pengguna';
  const greetingName = activeUsername;
  const roleLabel = profile?.role || 'agent';

  return (
    <section className="overflow-hidden rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-xs sm:p-5">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/ndalem-prabu-logo.svg"
            alt="Emblem NDALEM PRABU"
            className="h-9 w-9 rounded-xl border border-[#E5DFD3]"
          />
          <div>
            <p className="text-sm font-bold text-[#26211B]">NDALEM PRABU</p>
            <p className="text-xs text-[#7B7267]">@{activeUsername}</p>
          </div>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ECE7DD] bg-[#FAF8F4] text-[#5C4632]">
          <Bell className="h-4 w-4" />
        </span>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#5B4736] via-[#7A6552] to-[#B7A694] p-5 text-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-[#FAF8F4] backdrop-blur-xs">
            <Sparkles className="h-3 w-3" />
            <span>NDALEM PRABU PROPERTI</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#4E3824]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {roleLabel}
            </span>
            <span className="rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-medium text-white/95">
              {profile?.is_active === false ? 'Nonaktif' : 'Aktif'}
            </span>
          </div>
        </div>

        <h2 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
          Halo, {greetingName}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-white/85 sm:text-sm">
          @{activeUsername} · Ringkasan stok kavling, proyek aktif, dan alur transaksi harian Anda.
        </p>
      </div>
    </section>
  );
}
