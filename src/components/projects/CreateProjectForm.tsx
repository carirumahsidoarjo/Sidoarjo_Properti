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
      className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/80 p-4"
    >
      <h2 className="text-sm font-semibold text-white">Tambah Project Baru</h2>
      {errorMsg && (
        <p className="rounded bg-red-950/60 p-2 text-xs text-red-300">{errorMsg}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          placeholder="Nama project (misal: Puri Sambisari)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <input
          type="text"
          required
          placeholder="Lokasi / Kecamatan (misal: Gedangan, Sidoarjo)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <input
          type="text"
          placeholder="Akses jalan / catatan rute"
          value={accessNotes}
          onChange={(e) => setAccessNotes(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <input
          type="text"
          placeholder="Nama developer / partner"
          value={developerName}
          onChange={(e) => setDeveloperName(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-50"
      >
        {loading ? 'Menyimpan...' : 'Simpan Project'}
      </button>
    </form>
  );
}
