'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, User, Sparkles } from 'lucide-react';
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
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [usernameInput, setUsernameInput] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const cleanUsername = normalizeUsername(usernameInput);
    if (!cleanUsername || cleanUsername.length < 3) {
      setMessage({
        type: 'error',
        text: 'Username minimal 3 karakter (huruf, angka, atau underscore).',
      });
      return;
    }

    if (password.length < 6) {
      setMessage({
        type: 'error',
        text: 'Password minimal 6 karakter.',
      });
      return;
    }

    setLoading(true);
    const supabase = createClient();

    if (mode === 'login') {
      const { data: resolvedEmail } = await supabase.rpc('get_email_by_username', {
        p_username: cleanUsername,
      });

      const internalEmail =
        typeof resolvedEmail === 'string' && resolvedEmail.includes('@')
          ? resolvedEmail
          : `${cleanUsername}@ndalemprabu.local`;

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: internalEmail,
        password,
      });

      setLoading(false);

      if (signInError) {
        setMessage({
          type: 'error',
          text:
            signInError.message === 'Invalid login credentials'
              ? 'Username atau password salah. Jika pengguna baru, pilih tab "Daftar Akun Baru".'
              : signInError.message,
        });
        return;
      }

      router.push('/dashboard');
      router.refresh();
      return;
    }

    // Mode Daftar Akun Baru: hanya Username & Password
    const syntheticEmail = `${cleanUsername}@ndalemprabu.local`;

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: syntheticEmail,
      password,
      options: {
        data: {
          username: cleanUsername,
          full_name: cleanUsername,
        },
      },
    });

    if (signUpError) {
      setLoading(false);
      setMessage({
        type: 'error',
        text: signUpError.message.toLowerCase().includes('already registered')
          ? `Username "${cleanUsername}" sudah digunakan. Silakan pilih username lain atau masuk.`
          : signUpError.message,
      });
      return;
    }

    if (signUpData.user) {
      await supabase.from('profiles').upsert(
        {
          id: signUpData.user.id,
          username: cleanUsername,
          full_name: cleanUsername,
          email: syntheticEmail,
          role: 'agent',
          is_active: true,
        },
        { onConflict: 'id' }
      );
    }

    setLoading(false);

    if (signUpData.session) {
      router.push('/dashboard');
      router.refresh();
    } else {
      setMode('login');
      setUsernameInput(cleanUsername);
      setMessage({
        type: 'success',
        text: `Akun "${cleanUsername}" berhasil dibuat. Silakan masuk dengan username dan password Anda.`,
      });
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-6 shadow-sm sm:p-7">
      <div className="mb-5 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EFE6] px-3 py-1 text-[11px] font-semibold text-[#6B4E2E]">
          <Sparkles className="h-3.5 w-3.5 text-[#C47A3A]" />
          <span>NDALEM PRABU PROPERTI</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#26211B]">
          {mode === 'login' ? 'Masuk ke Workspace' : 'Daftar Akun Baru'}
        </h1>
        <p className="text-xs text-[#7B7267]">
          {mode === 'login'
            ? 'Masukkan username dan password Anda untuk melanjutkan.'
            : 'Buat akun baru cukup dengan username unik dan password.'}
        </p>
      </div>

      <div className="mb-5 grid grid-cols-2 rounded-2xl bg-[#F6F3EC] p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setMessage(null);
          }}
          className={`rounded-xl py-2 transition ${
            mode === 'login'
              ? 'bg-[#FFFFFF] text-[#26211B] shadow-2xs'
              : 'text-[#7B7267] hover:text-[#26211B]'
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setMessage(null);
          }}
          className={`rounded-xl py-2 transition ${
            mode === 'register'
              ? 'bg-[#FFFFFF] text-[#26211B] shadow-2xs'
              : 'text-[#7B7267] hover:text-[#26211B]'
          }`}
        >
          Daftar Akun Baru
        </button>
      </div>

      {message && (
        <div
          className={`mb-4 rounded-2xl p-3 text-xs ${
            message.type === 'error'
              ? 'border border-red-200 bg-red-50 text-red-700'
              : 'border border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#3B342C]">
            Username
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#9A9185]" />
            <input
              type="text"
              required
              autoComplete="username"
              placeholder="contoh: budi_properti"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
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
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Minimal 6 karakter"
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
          {loading
            ? 'Memproses...'
            : mode === 'login'
              ? 'Masuk ke Dashboard'
              : 'Daftar & Masuk'}
        </button>
      </form>
    </div>
  );
}
