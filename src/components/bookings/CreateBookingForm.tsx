'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type CustomerOption = { id: string; full_name: string; phone: string };
type UnitOption = {
  id: string;
  unit_code: string;
  unit_type: string;
  price_idr: number;
  project_name: string;
};

export function CreateBookingForm({
  customers,
  availableUnits,
  defaultCustomerId,
}: {
  customers: CustomerOption[];
  availableUnits: UnitOption[];
  defaultCustomerId?: string;
}) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState(
    defaultCustomerId && customers.some((c) => c.id === defaultCustomerId)
      ? defaultCustomerId
      : customers[0]?.id ?? ''
  );
  const [unitId, setUnitId] = useState(availableUnits[0]?.id ?? '');
  const [bookingFee, setBookingFee] = useState('5000000');
  const [agreedPrice, setAgreedPrice] = useState(
    availableUnits[0] ? String(availableUnits[0].price_idr) : ''
  );
  const [paymentMethod, setPaymentMethod] = useState('KPR');
  const [status, setStatus] = useState<'reserved' | 'booked' | 'akad'>('booked');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUnitChange = (nextUnitId: string) => {
    setUnitId(nextUnitId);
    const selected = availableUnits.find((u) => u.id === nextUnitId);
    if (selected) {
      setAgreedPrice(String(selected.price_idr));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !unitId) {
      setErrorMsg('Pilih buyer dan unit yang tersedia terlebih dahulu.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const bookingCode = `BK-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Date.now()
      .toString()
      .slice(-4)}`;

    const { error } = await supabase.from('bookings').insert({
      booking_code: bookingCode,
      customer_id: customerId,
      unit_id: unitId,
      agent_id: user?.id ?? null,
      booking_fee_idr: Number(bookingFee || 0),
      agreed_price_idr: Number(agreedPrice || 0),
      payment_method: paymentMethod,
      status,
      notes: notes.trim() || null,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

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
      <h2 className="text-sm font-bold text-[#26211B]">Input Booking Kavling</h2>
      {errorMsg && (
        <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-700">{errorMsg}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          className={inputClass}
        >
          {customers.length === 0 ? (
            <option value="">Belum ada data buyer</option>
          ) : (
            customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name} ({c.phone})
              </option>
            ))
          )}
        </select>

        <select
          value={unitId}
          onChange={(e) => handleUnitChange(e.target.value)}
          className={inputClass}
        >
          {availableUnits.length === 0 ? (
            <option value="">Tidak ada unit available</option>
          ) : (
            availableUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.project_name} · {u.unit_code} ({u.unit_type})
              </option>
            ))
          )}
        </select>

        <input
          type="number"
          required
          placeholder="Booking Fee / UTJ (Rp)"
          value={bookingFee}
          onChange={(e) => setBookingFee(e.target.value)}
          className={inputClass}
        />

        <input
          type="number"
          required
          placeholder="Harga Deal (Rp)"
          value={agreedPrice}
          onChange={(e) => setAgreedPrice(e.target.value)}
          className={inputClass}
        />

        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className={inputClass}
        >
          <option value="KPR">Skema: KPR Bank</option>
          <option value="Cash Keras">Skema: Cash Keras</option>
          <option value="Cash Bertahap">Skema: Cash Bertahap / Inhouse</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'reserved' | 'booked' | 'akad')}
          className={inputClass}
        >
          <option value="reserved">Status: Reserved (Hold Sementara)</option>
          <option value="booked">Status: Booked (UTJ Masuk)</option>
          <option value="akad">Status: Akad / Sold</option>
        </select>
      </div>

      <input
        type="text"
        placeholder="Catatan promo, bonus kanopi/pagar, atau bank KPR"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className={`w-full ${inputClass}`}
      />

      <button
        type="submit"
        disabled={loading || customers.length === 0 || availableUnits.length === 0}
        className="rounded-full bg-[#4E3824] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#3A291A] disabled:opacity-50"
      >
        {loading ? 'Memproses...' : 'Simpan Booking'}
      </button>
    </form>
  );
}
