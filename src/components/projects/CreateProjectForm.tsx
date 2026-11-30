'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function toSlug(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function CreateProjectForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [accessNotes, setAccessNotes] = useState('');
  const [developerName, setDeveloperName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const baseSlug = toSlug(name) || 'project';
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const { error } = await supabase.from('projects').insert({
      name: name.trim(),
      slug,
      location: location.trim(),
      access_notes: accessNotes.trim() || null,
      developer_name: developerName.trim() || null,
      created_by: user?.id ?? null,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setName('');
    setLocation('');
    setAccessNotes('');
    setDeveloperName('');
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5 rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5"
    >
      <h2 className="text-sm font-bold text-[#26211B]">Tambah Project Baru</h2>
      {errorMsg && (
        <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-700">{errorMsg}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          placeholder="Nama project (misal: Puri Sambisari)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#26211B] placeholder:text-[#9A9185] focus:border-[#8A5A2B] focus:bg-white focus:outline-none"
        />
        <input
          type="text"
          required
          placeholder="Lokasi / Kecamatan (misal: Gedangan, Sidoarjo)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#26211B] placeholder:text-[#9A9185] focus:border-[#8A5A2B] focus:bg-white focus:outline-none"
        />
        <input
          type="text"
          placeholder="Akses jalan / catatan rute"
          value={accessNotes}
          onChange={(e) => setAccessNotes(e.target.value)}
          className="rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#26211B] placeholder:text-[#9A9185] focus:border-[#8A5A2B] focus:bg-white focus:outline-none"
        />
        <input
          type="text"
          placeholder="Nama developer / partner"
          value={developerName}
          onChange={(e) => setDeveloperName(e.target.value)}
          className="rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#26211B] placeholder:text-[#9A9185] focus:border-[#8A5A2B] focus:bg-white focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-full bg-[#4E3824] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#3A291A] disabled:opacity-50"
      >
        {loading ? 'Menyimpan...' : 'Simpan Project'}
      </button>
    </form>
  );
}
