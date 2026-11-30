'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, User, Lock, Sparkles } from 'lucide-react';
import { PropertyBrandLogo } from '@/components/brand/PropertyBrandLogo';
import { createClient } from '@/lib/supabase/client';

function normalizeUsername(raw: string) {
  return raw
    .toLowerCase()
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function UsernameAuthForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmed = identifier.trim().toLowerCase();
    if (!trimmed) {
      setErrorMsg('Masukkan username atau email yang terdaftar.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);
    const supabase = createClient();

    let loginEmail = trimmed;
    if (!trimmed.includes('@')) {
      const cleanUsername = normalizeUsername(trimmed);
      const { data: resolvedEmail } = await supabase.rpc('get_email_by_username', {
        p_username: cleanUsername,
      });

      if (!resolvedEmail || typeof resolvedEmail !== 'string' || !resolvedEmail.includes('@')) {
        setLoading(false);
        setErrorMsg(
          `Username "${cleanUsername}" belum terdaftar di sistem. Hubungi admin/owner untuk mendaftarkan akun.`
        );
        return;
      }

      loginEmail = resolvedEmail;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    setLoading(false);

    if (signInError) {
      setErrorMsg(
        signInError.message === 'Invalid login credentials'
          ? 'Username/email atau password salah.'
          : signInError.message
      );
      return;
    }

    router.push('/dashboard');
    router.refresh();
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-6 shadow-sm sm:p-7">
      <div className="mb-5 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EFE6] px-3 py-1 text-[11px] font-semibold text-[#6B4E2E]">
          <Sparkles className="h-3.5 w-3.5 text-[#C47A3A]" />
          <span>NDALEM PRABU PROPERTI</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#26211B]">
          Masuk ke Workspace
        </h1>
        <p className="text-xs text-[#7B7267]">
          Hanya akun username atau email yang terdaftar di sistem yang dapat masuk.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#3B342C]">
            Username atau Email Terdaftar
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#9A9185]" />
            <input
              type="text"
              required
              autoComplete="username"
              placeholder="contoh: farissfauzi3"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full rounded-2xl border border-[#E2DDD2] bg-[#FAF8F4] py-2.5 pr-3.5 pl-10 text-sm text-[#26211B] placeholder:text-[#9A9185] focus:border-[#8A5A2B] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#3B342C]">
            Password
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#9A9185]" />
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-[#E2DDD2] bg-[#FAF8F4] py-2.5 pr-3.5 pl-10 text-sm text-[#26211B] placeholder:text-[#9A9185] focus:border-[#8A5A2B] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-[#4E3824] py-2.5 text-sm font-semibold text-white transition hover:bg-[#3A291A] disabled:opacity-50"
        >
          {loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
        </button>
      </form>

      <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#FAF8F4] p-3 text-[11px] text-[#7B7267]">
        <Lock className="h-3.5 w-3.5 shrink-0 text-[#8A5A2B]" />
        <span>Pendaftaran akun baru dilakukan oleh pengelola melalui Supabase.</span>
      </div>
    </div>
  );
}
