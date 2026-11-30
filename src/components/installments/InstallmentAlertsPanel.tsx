'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BellRing, CalendarClock, CheckCircle2, ExternalLink, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const OWNER_WA_NUMBER = '6281231889956';

type BookingChoice = {
  id: string;
  label: string;
};

type ScheduleRow = {
  id: string;
  booking_id: string;
  installment_no: number;
  due_date: string;
  amount_idr: number;
  status: string;
  last_notified_at: string | null;
  customer_name: string;
  customer_phone: string;
  unit_label: string;
};

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildSingleWaUrl(item: ScheduleRow) {
  const text = [
    `*PENGINGAT JATUH TEMPO ANGSURAN*`,
    `NDALEM PRABU PROPERTI`,
    ``,
    `Customer: *${item.customer_name}* (${item.customer_phone})`,
    `Unit: ${item.unit_label}`,
    `Angsuran ke-#${item.installment_no}`,
    `Jatuh Tempo: ${item.due_date}`,
    `Nominal: *${formatRupiah(Number(item.amount_idr || 0))}*`,
  ].join('\n');

  return `https://wa.me/${OWNER_WA_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function InstallmentAlertsPanel({
  bookings,
  schedules,
  canManage,
}: {
  bookings: BookingChoice[];
  schedules: ScheduleRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [bookingId, setBookingId] = useState(bookings[0]?.id ?? '');
  const [installmentNo, setInstallmentNo] = useState('1');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [amountIdr, setAmountIdr] = useState('');
  const [saving, setSaving] = useState(false);
  const [sendingAlert, setSendingAlert] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [lastWaUrl, setLastWaUrl] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const overdueItems = schedules.filter((s) => s.status !== 'paid' && s.due_date <= today);

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId) return;

    setSaving(true);
    setFeedback(null);
    const supabase = createClient();

    const { error } = await supabase.from('installment_schedules').insert({
      booking_id: bookingId,
      installment_no: Number(installmentNo || 1),
      due_date: dueDate,
      amount_idr: Number(amountIdr || 0),
      status: dueDate <= today ? 'overdue' : 'pending',
    });

    setSaving(false);
    if (error) {
      setFeedback(`Gagal menyimpan jadwal: ${error.message}`);
      return;
    }

    setAmountIdr('');
    setFeedback('Jadwal angsuran berhasil ditambahkan.');
    router.refresh();
  };

  const handleTriggerPhoneAlert = async () => {
    setSendingAlert(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/notifications/installment-due', {
        method: 'POST',
      });
      const data = await res.json();
      setSendingAlert(false);

      if (!res.ok) {
        setFeedback(`Gagal menyiapkan notifikasi WA: ${data.error || 'Error'}`);
        return;
      }

      if (data.sentCount === 0 || !data.waUrl) {
        setFeedback('Tidak ada tagihan angsuran yang jatuh tempo hari ini.');
        return;
      }

      setLastWaUrl(data.waUrl);
      setFeedback(
        `Rekap ${data.sentCount} tagihan jatuh tempo siap dikirim ke WA +62 812-3188-9956.`
      );
      window.open(data.waUrl, '_blank', 'noopener,noreferrer');
      router.refresh();
    } catch {
      setSendingAlert(false);
      setFeedback('Gagal menghubungi endpoint notifikasi.');
    }
  };

  const handleMarkPaid = async (scheduleId: string) => {
    const supabase = createClient();
    await supabase
      .from('installment_schedules')
      .update({ status: 'paid', updated_at: new Date().toISOString() })
      .eq('id', scheduleId);
    router.refresh();
  };

  const inputClass =
    'rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#26211B] placeholder:text-[#9A9185] focus:border-[#8A5A2B] focus:bg-white focus:outline-none';

  return (
    <section className="space-y-4 rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#E7F2E9] text-[#3D6B47]">
            <BellRing className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#26211B]">
              Jadwal Angsuran & Notifikasi WA (0812-3188-9956)
            </h2>
            <p className="text-xs text-[#7B7267]">
              {overdueItems.length} angsuran jatuh tempo / belum lunas per tanggal {today}
            </p>
          </div>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={handleTriggerPhoneAlert}
            disabled={sendingAlert}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2E6F40] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#235631] disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{sendingAlert ? 'Menyiapkan...' : 'Kirim Rekap ke WA Saya'}</span>
          </button>
        )}
      </div>

      {feedback && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-2.5 text-xs text-[#3B342C]">
          <span>{feedback}</span>
          {lastWaUrl && (
            <a
              href={lastWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#2E6F40] hover:underline"
            >
              <span>Buka WhatsApp</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}

      {canManage && bookings.length > 0 && (
        <form onSubmit={handleAddSchedule} className="grid gap-2.5 sm:grid-cols-5">
          <select
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            className={`sm:col-span-2 ${inputClass}`}
          >
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1}
            required
            placeholder="Ke-#"
            value={installmentNo}
            onChange={(e) => setInstallmentNo(e.target.value)}
            className={inputClass}
          />

          <input
            type="date"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={inputClass}
          />

          <div className="flex gap-2">
            <input
              type="number"
              required
              min={1}
              placeholder="Nominal Rp"
              value={amountIdr}
              onChange={(e) => setAmountIdr(e.target.value)}
              className={`w-full ${inputClass}`}
            />
            <button
              type="submit"
              disabled={saving}
              className="shrink-0 rounded-xl bg-[#3D7A7A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#316363] disabled:opacity-50"
            >
              {saving ? '...' : '+'}
            </button>
          </div>
        </form>
      )}

      {schedules.length > 0 && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {schedules.map((item) => {
            const isOverdue = item.status !== 'paid' && item.due_date <= today;
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3 text-xs ${
                  isOverdue
                    ? 'border-red-200 bg-red-50/70'
                    : 'border-[#ECE7DD] bg-[#FAF8F4]'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-[#26211B]">
                    {item.customer_name} · Angsuran #{item.installment_no}
                  </p>
                  <p className="inline-flex items-center gap-1 text-[11px] text-[#7B7267]">
                    <CalendarClock className="h-3 w-3 text-[#C47A3A]" />
                    Jatuh tempo: {item.due_date} · {item.unit_label}
                  </p>
                  <p className="font-semibold text-[#3D6B47]">
                    {formatRupiah(Number(item.amount_idr || 0))}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      item.status === 'paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : isOverdue
                          ? 'bg-red-100 text-red-700'
                          : 'bg-[#F3EFE6] text-[#6B4E2E]'
                    }`}
                  >
                    {item.status === 'paid' ? 'Lunas' : isOverdue ? 'Jatuh Tempo' : 'Menunggu'}
                  </span>

                  {item.status !== 'paid' && (
                    <a
                      href={buildSingleWaUrl(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#2E6F40] px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-[#235631]"
                    >
                      <Send className="h-2.5 w-2.5" />
                      <span>Kirim WA</span>
                    </a>
                  )}

                  {canManage && item.status !== 'paid' && (
                    <button
                      type="button"
                      onClick={() => handleMarkPaid(item.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D8D1C4] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#3D6B47] hover:bg-emerald-50"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Tandai Lunas</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
