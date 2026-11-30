import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserAccessRole } from '@/lib/auth/canManage';
import { CreatePaymentForm } from './CreatePaymentForm';
import { InstallmentAlertsPanel } from '@/components/installments/InstallmentAlertsPanel';

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

const TYPE_LABEL: Record<string, string> = {
  booking_fee: 'UTJ / Booking Fee',
  dp: 'Uang Muka (DP)',
  installment: 'Angsuran',
  akad_settlement: 'Pelunasan Akad',
  other: 'Lainnya',
};

export async function PaymentsSection() {
  await connection();
  const supabase = await createClient();
  const { canManage } = await getUserAccessRole();

  const [
    { data: bookings },
    { data: payments, error },
    { data: rawSchedules },
  ] = await Promise.all([
    supabase
      .from('bookings')
      .select('id, booking_code, customers(full_name), units(unit_code, projects(name))')
      .order('created_at', { ascending: false }),
    supabase
      .from('payments')
      .select(
        'id, receipt_code, payment_type, amount_idr, payment_date, channel, notes, bookings(booking_code, customers(full_name), units(unit_code))'
      )
      .order('payment_date', { ascending: false }),
    supabase
      .from('installment_schedules')
      .select(
        'id, booking_id, installment_no, due_date, amount_idr, status, last_notified_at, bookings(booking_code, customers(full_name, phone), units(unit_code, projects(name)))'
      )
      .order('due_date', { ascending: true }),
  ]);

  const bookingOptions = (bookings ?? []).map((b) => {
    const cust = Array.isArray(b.customers) ? b.customers[0] : b.customers;
    const unit = Array.isArray(b.units) ? b.units[0] : b.units;
    const proj = unit?.projects
      ? Array.isArray(unit.projects)
        ? unit.projects[0]
        : unit.projects
      : null;
    return {
      id: b.id,
      label: `${b.booking_code} · ${cust?.full_name ?? 'Buyer'} (${proj?.name ?? ''} ${unit?.unit_code ?? ''})`.trim(),
    };
  });

  const scheduleRows = (rawSchedules ?? []).map((s) => {
    const bk = Array.isArray(s.bookings) ? s.bookings[0] : s.bookings;
    const cust = bk?.customers
      ? Array.isArray(bk.customers)
        ? bk.customers[0]
        : bk.customers
      : null;
    const unit = bk?.units
      ? Array.isArray(bk.units)
        ? bk.units[0]
        : bk.units
      : null;
    const proj = unit?.projects
      ? Array.isArray(unit.projects)
        ? unit.projects[0]
        : unit.projects
      : null;
    return {
      id: s.id,
      booking_id: s.booking_id,
      installment_no: s.installment_no,
      due_date: s.due_date,
      amount_idr: Number(s.amount_idr || 0),
      status: s.status,
      last_notified_at: s.last_notified_at,
      customer_name: cust?.full_name ?? 'Customer',
      customer_phone: cust?.phone ?? '-',
      unit_label: `${proj?.name ?? ''} ${unit?.unit_code ?? ''}`.trim(),
    };
  });

  const totalCollected = (payments ?? []).reduce(
    (sum, p) => sum + Number(p.amount_idr || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5">
        <p className="text-xs font-medium text-[#7B7267]">Total Dana Masuk Tercatat</p>
        <p className="mt-1 text-2xl font-bold text-[#3D6B47]">{formatRupiah(totalCollected)}</p>
      </div>

      <InstallmentAlertsPanel
        bookings={bookingOptions}
        schedules={scheduleRows}
        canManage={canManage}
      />

      {canManage ? (
        <CreatePaymentForm bookings={bookingOptions.map((b) => ({
          id: b.id,
          booking_code: b.label.split(' · ')[0] || b.id,
          customer_name: b.label,
          unit_label: '',
        }))} />
      ) : (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3 text-xs text-[#7B7267]">
          Mode lihat saja: Anda hanya dapat melihat catatan pembayaran.
        </div>
      )}

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          Gagal memuat data payments: {error.message}
        </p>
      ) : !payments || payments.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-6 text-center text-sm text-[#7B7267]">
          Belum ada catatan pembayaran masuk.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {payments.map((pay) => {
            const bk = Array.isArray(pay.bookings) ? pay.bookings[0] : pay.bookings;
            const cust = bk?.customers
              ? Array.isArray(bk.customers)
                ? bk.customers[0]
                : bk.customers
              : null;
            const unit = bk?.units
              ? Array.isArray(bk.units)
                ? bk.units[0]
                : bk.units
              : null;

            return (
              <div
                key={pay.id}
                className="space-y-2 rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#6B4E2E]">{pay.receipt_code}</span>
                  <span className="rounded-full bg-[#E7F2E9] px-2.5 py-0.5 text-[11px] font-semibold text-[#3D6B47]">
                    {TYPE_LABEL[pay.payment_type] ?? pay.payment_type}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#26211B]">
                  {cust?.full_name ?? 'Buyer'} · Kavling {unit?.unit_code ?? '-'}
                </p>
                <p className="text-xs text-[#7B7267]">
                  {pay.payment_date} · {pay.channel} ({bk?.booking_code ?? '-'})
                </p>
                {pay.notes && <p className="text-xs text-[#5D554B]">{pay.notes}</p>}
                <p className="border-t border-[#F0ECE3] pt-2 text-sm font-bold text-[#3D6B47]">
                  {formatRupiah(Number(pay.amount_idr || 0))}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
