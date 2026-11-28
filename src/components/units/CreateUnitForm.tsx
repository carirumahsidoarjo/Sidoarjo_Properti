'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type ProjectOption = {
  id: string;
  name: string;
};

export function CreateUnitForm({
  projects,
  defaultProjectId,
}: {
  projects: ProjectOption[];
  defaultProjectId?: string;
}) {
  const router = useRouter();
  const [projectId, setProjectId] = useState(
    defaultProjectId && projects.some((p) => p.id === defaultProjectId)
      ? defaultProjectId
      : projects[0]?.id ?? ''
  );
  const [unitCode, setUnitCode] = useState('');
  const [unitType, setUnitType] = useState('');
  const [landArea, setLandArea] = useState('');
  const [buildingArea, setBuildingArea] = useState('');
  const [priceIdr, setPriceIdr] = useState('');
  const [status, setStatus] = useState<'available' | 'booked' | 'sold' | 'reserved'>('available');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) {
      setErrorMsg('Pilih project terlebih dahulu.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const supabase = createClient();
    const { error } = await supabase.from('units').insert({
      project_id: projectId,
      unit_code: unitCode.trim().toUpperCase(),
      unit_type: unitType.trim(),
      land_area_m2: landArea ? Number(landArea) : null,
      building_area_m2: buildingArea ? Number(buildingArea) : null,
      price_idr: Number(priceIdr || 0),
      status,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setUnitCode('');
    setUnitType('');
    setLandArea('');
    setBuildingArea('');
    setPriceIdr('');
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/80 p-4"
    >
      <h2 className="text-sm font-semibold text-white">Tambah Unit / Kavling</h2>
      {errorMsg && (
        <p className="rounded bg-red-950/60 p-2 text-xs text-red-300">{errorMsg}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        >
          {projects.length === 0 ? (
            <option value="">Belum ada project</option>
          ) : (
            projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))
          )}
        </select>

        <input
          type="text"
          required
          placeholder="Kode unit (misal: A-01)"
          value={unitCode}
          onChange={(e) => setUnitCode(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />

        <input
          type="text"
          required
          placeholder="Tipe (misal: Tipe 36/60)"
          value={unitType}
          onChange={(e) => setUnitType(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />

        <input
          type="number"
          step="0.5"
          placeholder="Luas tanah (m²)"
          value={landArea}
          onChange={(e) => setLandArea(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />

        <input
          type="number"
          step="0.5"
          placeholder="Luas bangunan (m²)"
          value={buildingArea}
          onChange={(e) => setBuildingArea(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />

        <input
          type="number"
          required
          placeholder="Harga (Rp, angka saja)"
          value={priceIdr}
          onChange={(e) => setPriceIdr(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as 'available' | 'booked' | 'sold' | 'reserved')
          }
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        >
          <option value="available">Available (Tersedia)</option>
          <option value="reserved">Reserved</option>
          <option value="booked">Booked</option>
          <option value="sold">Sold (Terjual)</option>
        </select>

        <button
          type="submit"
          disabled={loading || projects.length === 0}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-50"
        >
          {loading ? 'Menyimpan...' : 'Simpan Unit'}
        </button>
      </div>
    </form>
  );
}
