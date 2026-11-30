'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type BookingOption = {
  id: string;
  booking_code: string;
  customer_name: string;
  agreed_price_idr: number;
};

export function CreateCommissionForm({ bookings }: { bookings: BookingOption[] }) {
  const router = useRouter();
  const [bookingId, setBookingId] = useState(bookings[0]?.id ?? '');
  const [agentName, setAgentName] = useState('');
  const [ratePct, setRatePct] = useState('2.5');
  const [amountIdr, setAmountIdr] = useState(
    bookings[0] ? String(Math.round(bookings[0].agreed_price_idr * 0.025)) : ''
  );
  const [status, setStatus] = useState<'pending' | 'approved' | 'paid'>('pending');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recalculateAmount = (nextBookingId: string, nextRate: string) => {
    const selected = bookings.find((b) => b.id === nextBookingId);
    const pct = Number(nextRate || 0);
    if (selected && pct >= 0) {
      setAmountIdr(String(Math.round((selected.agreed_price_idr * pct) / 100)));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId) {
      setErrorMsg('Pilih transaksi booking terlebih dahulu.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from('commissions').insert({
      booking_id: bookingId,
      agent_name: agentName.trim(),
      agent_id: user?.id ?? null,
      commission_rate_pct: Number(ratePct || 0),
      commission_amount_idr: Number(amountIdr || 0),
      status,
      paid_date: status === 'paid' ? new Date().toISOString().slice(0, 10) : null,
      notes: notes.trim() || null,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setAgentName('');
    setNotes('');
    router.refresh();
  };

  const inputClass =
    'rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#26211B] placeholder:text-[#9A9185] focus:border-[#8A5A2B] focus:bg-white focus:outline-none';

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5 rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5"
    >
      <h2 className="text-sm font-bold text-[#26211B]">Input Komisi Marketing / Agen</h2>
      {errorMsg && (
        <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-700">{errorMsg}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          value={bookingId}
          onChange={(e) => {
            setBookingId(e.target.value);
            recalculateAmount(e.target.value, ratePct);
          }}
          className={inputClass}
        >
          {bookings.length === 0 ? (
            <option value="">Belum ada transaksi booking</option>
          ) : (
            bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.booking_code} · {b.customer_name}
              </option>
            ))
          )}
        </select>

        <input
          type="text"
          required
          placeholder="Nama Agen / Marketing"
          value={agentName}
          onChange={(e) => setAgentName(e.target.value)}
          className={inputClass}
        />

        <input
          type="number"
          step="0.1"
          required
          placeholder="Persentase Komisi (%)"
          value={ratePct}
          onChange={(e) => {
            setRatePct(e.target.value);
            recalculateAmount(bookingId, e.target.value);
          }}
          className={inputClass}
        />

        <input
          type="number"
          required
          placeholder="Nominal Komisi (Rp)"
          value={amountIdr}
          onChange={(e) => setAmountIdr(e.target.value)}
          className={inputClass}
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'pending' | 'approved' | 'paid')}
          className={inputClass}
        >
          <option value="pending">Status: Pending (Menunggu Akad/DP)</option>
          <option value="approved">Status: Approved (Siap Cair)</option>
          <option value="paid">Status: Paid (Sudah Dicairkan)</option>
        </select>

        <input
          type="text"
          placeholder="Catatan pencairan / rekening agen"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={loading || bookings.length === 0}
        className="rounded-full bg-[#4E3824] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#3A291A] disabled:opacity-50"
      >
        {loading ? 'Menyimpan...' : 'Simpan Komisi'}
      </button>
    </form>
  );
}
