'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type BookingOption = {
  id: string;
  booking_code: string;
  customer_name: string;
  unit_label: string;
};

export function CreatePaymentForm({ bookings }: { bookings: BookingOption[] }) {
  const router = useRouter();
  const [bookingId, setBookingId] = useState(bookings[0]?.id ?? '');
  const [paymentType, setPaymentType] = useState<
    'booking_fee' | 'dp' | 'installment' | 'akad_settlement' | 'other'
  >('dp');
  const [amountIdr, setAmountIdr] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [channel, setChannel] = useState('Transfer BCA');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

    const receiptCode = `KW-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Date.now()
      .toString()
      .slice(-4)}`;

    const { error } = await supabase.from('payments').insert({
      receipt_code: receiptCode,
      booking_id: bookingId,
      payment_type: paymentType,
      amount_idr: Number(amountIdr || 0),
      payment_date: paymentDate,
      channel: channel.trim() || 'Transfer Bank',
      notes: notes.trim() || null,
      recorded_by: user?.id ?? null,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setAmountIdr('');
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
      <h2 className="text-sm font-bold text-[#26211B]">Catat Pembayaran Masuk</h2>
      {errorMsg && (
        <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-700">{errorMsg}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          value={bookingId}
          onChange={(e) => setBookingId(e.target.value)}
          className={inputClass}
        >
          {bookings.length === 0 ? (
            <option value="">Belum ada transaksi booking</option>
          ) : (
            bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.booking_code} · {b.customer_name} ({b.unit_label})
              </option>
            ))
          )}
        </select>

        <select
          value={paymentType}
          onChange={(e) =>
            setPaymentType(
              e.target.value as 'booking_fee' | 'dp' | 'installment' | 'akad_settlement' | 'other'
            )
          }
          className={inputClass}
        >
          <option value="booking_fee">Jenis: Booking Fee / UTJ</option>
          <option value="dp">Jenis: Uang Muka (DP)</option>
          <option value="installment">Jenis: Angsuran / Termin</option>
          <option value="akad_settlement">Jenis: Pelunasan / Pencairan Akad</option>
          <option value="other">Jenis: Biaya Lainnya</option>
        </select>

        <input
          type="number"
          required
          min={1}
          placeholder="Nominal pembayaran (Rp)"
          value={amountIdr}
          onChange={(e) => setAmountIdr(e.target.value)}
          className={inputClass}
        />

        <input
          type="date"
          required
          value={paymentDate}
          onChange={(e) => setPaymentDate(e.target.value)}
          className={inputClass}
        />

        <input
          type="text"
          placeholder="Metode / Rekening (misal: Transfer BCA, Cash)"
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          className={inputClass}
        />

        <input
          type="text"
          placeholder="Keterangan kwitansi (misal: DP Tahap 1)"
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
        {loading ? 'Menyimpan...' : 'Simpan Pembayaran'}
      </button>
    </form>
  );
}
