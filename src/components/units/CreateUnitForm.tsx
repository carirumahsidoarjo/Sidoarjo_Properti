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

  const inputClass =
    'rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#26211B] placeholder:text-[#9A9185] focus:border-[#8A5A2B] focus:bg-white focus:outline-none';

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5 rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5"
    >
      <h2 className="text-sm font-bold text-[#26211B]">Tambah Unit / Kavling</h2>
      {errorMsg && (
        <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-700">{errorMsg}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className={inputClass}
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
          className={inputClass}
        />

        <input
          type="text"
          required
          placeholder="Tipe (misal: Tipe 36/60)"
          value={unitType}
          onChange={(e) => setUnitType(e.target.value)}
          className={inputClass}
        />

        <input
          type="number"
          step="0.5"
          placeholder="Luas tanah (m²)"
          value={landArea}
          onChange={(e) => setLandArea(e.target.value)}
          className={inputClass}
        />

        <input
          type="number"
          step="0.5"
          placeholder="Luas bangunan (m²)"
          value={buildingArea}
          onChange={(e) => setBuildingArea(e.target.value)}
          className={inputClass}
        />

        <input
          type="number"
          required
          placeholder="Harga (Rp, angka saja)"
          value={priceIdr}
          onChange={(e) => setPriceIdr(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as 'available' | 'booked' | 'sold' | 'reserved')
          }
          className="rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-2 text-xs font-medium text-[#26211B] focus:border-[#8A5A2B] focus:outline-none"
        >
          <option value="available">Available (Tersedia)</option>
          <option value="reserved">Reserved</option>
          <option value="booked">Booked</option>
          <option value="sold">Sold (Terjual)</option>
        </select>

        <button
          type="submit"
          disabled={loading || projects.length === 0}
          className="rounded-full bg-[#4E3824] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#3A291A] disabled:opacity-50"
        >
          {loading ? 'Menyimpan...' : 'Simpan Unit'}
        </button>
      </div>
    </form>
  );
}
