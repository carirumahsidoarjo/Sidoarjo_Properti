'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function ProjectCardActions({
  projectId,
  projectName,
  currentStatus,
}: {
  projectId: string;
  projectName: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<'status' | 'delete' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isSold = currentStatus === 'sold';

  const handleToggleStatus = async () => {
    setLoading('status');
    setErrorMsg(null);
    const nextStatus = isSold ? 'active' : 'sold';

    const supabase = createClient();
    const { error } = await supabase
      .from('projects')
      .update({
        status: nextStatus,
        is_active: nextStatus === 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('id', projectId);

    if (!error && nextStatus === 'sold') {
      // Otomatis ubah unit yang masih available di project ini menjadi sold
      await supabase
        .from('units')
        .update({ status: 'sold', updated_at: new Date().toISOString() })
        .eq('project_id', projectId)
        .in('status', ['available', 'reserved']);
    }

    setLoading(null);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    router.refresh();
  };

  const handleDeleteProject = async () => {
    setLoading('delete');
    setErrorMsg(null);

    const supabase = createClient();
    const { error } = await supabase.from('projects').delete().eq('id', projectId);

    setLoading(false as unknown as null);

    if (error) {
      setConfirmDelete(false);
      setErrorMsg(
        error.message.includes('foreign key')
          ? 'Project tidak bisa dihapus karena masih memiliki riwayat booking/pembayaran.'
          : error.message
      );
      return;
    }

    router.refresh();
  };

  return (
    <div className="space-y-2">
      {errorMsg && (
        <p className="rounded-xl bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700">
          {errorMsg}
        </p>
      )}

      {confirmDelete ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-red-200 bg-red-50/80 px-3 py-2 text-xs">
          <span className="font-medium text-red-800">
            Hapus permanen &ldquo;{projectName}&rdquo;?
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              disabled={loading === 'delete'}
              className="rounded-full border border-[#D8D1C4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#5D554B]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleDeleteProject}
              disabled={loading === 'delete'}
              className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {loading === 'delete' ? 'Menghapus...' : 'Ya, Hapus'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleStatus}
            disabled={loading !== null}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition disabled:opacity-50 ${
              isSold
                ? 'border border-[#D8D1C4] bg-[#FAF8F4] text-[#5D554B] hover:bg-[#F0ECE3]'
                : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
            }`}
          >
            {isSold ? (
              <>
                <RotateCcw className="h-3 w-3" />
                <span>{loading === 'status' ? 'Memproses...' : 'Aktifkan Kembali'}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3 w-3 text-amber-700" />
                <span>{loading === 'status' ? 'Memproses...' : 'Tandai SOLD'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            disabled={loading !== null}
            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50/70 px-3 py-1.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
          >
            <Trash2 className="h-3 w-3" />
            <span>Hapus</span>
          </button>
        </div>
      )}
    </div>
  );
}
