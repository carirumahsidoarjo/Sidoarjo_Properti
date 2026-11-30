import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserAccessRole } from '@/lib/auth/canManage';
import { CreateCommissionForm } from './CreateCommissionForm';

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function CommissionsSection() {
  await connection();
  const supabase = await createClient();
  const { canManage } = await getUserAccessRole();

  const [{ data: bookings }, { data: commissions, error }] = await Promise.all([
    supabase
      .from('bookings')
      .select('id, booking_code, agreed_price_idr, customers(full_name)')
      .order('created_at', { ascending: false }),
    supabase
      .from('commissions')
      .select(
        'id, agent_name, commission_rate_pct, commission_amount_idr, status, paid_date, notes, bookings(booking_code, customers(full_name), units(unit_code))'
      )
      .order('created_at', { ascending: false }),
  ]);

  const bookingOptions = (bookings ?? []).map((b) => {
    const cust = Array.isArray(b.customers) ? b.customers[0] : b.customers;
    return {
      id: b.id,
      booking_code: b.booking_code,
      customer_name: cust?.full_name ?? 'Buyer',
      agreed_price_idr: Number(b.agreed_price_idr || 0),
    };
  });

  const totalPending = (commissions ?? [])
    .filter((c) => c.status !== 'paid')
    .reduce((sum, c) => sum + Number(c.commission_amount_idr || 0), 0);

  const totalPaid = (commissions ?? [])
    .filter((c) => c.status === 'paid')
    .reduce((sum, c) => sum + Number(c.commission_amount_idr || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs">
          <p className="text-xs font-medium text-[#7B7267]">Komisi Belum Cair</p>
          <p className="mt-1 text-xl font-bold text-[#C47A3A]">{formatRupiah(totalPending)}</p>
        </div>
        <div className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs">
          <p className="text-xs font-medium text-[#7B7267]">Komisi Sudah Cair</p>
          <p className="mt-1 text-xl font-bold text-[#3D6B47]">{formatRupiah(totalPaid)}</p>
        </div>
      </div>

      {canManage ? (
        <CreateCommissionForm bookings={bookingOptions} />
      ) : (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3 text-xs text-[#7B7267]">
          Mode lihat saja: Anda hanya dapat melihat data komisi.
        </div>
      )}

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          Gagal memuat data komisi: {error.message}
        </p>
      ) : !commissions || commissions.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-6 text-center text-sm text-[#7B7267]">
          Belum ada catatan komisi agen.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {commissions.map((item) => {
            const bk = Array.isArray(item.bookings) ? item.bookings[0] : item.bookings;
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
                key={item.id}
                className="space-y-2 rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#26211B]">{item.agent_name}</span>
                  <span className="rounded-full bg-[#F3EFE6] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#6B4E2E]">
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-[#7B7267]">
                  {bk?.booking_code ?? '-'} · {cust?.full_name ?? 'Buyer'} (Unit{' '}
                  {unit?.unit_code ?? '-'})
                </p>
                {item.notes && <p className="text-xs text-[#5D554B]">{item.notes}</p>}
                <div className="flex items-center justify-between border-t border-[#F0ECE3] pt-2 text-xs">
                  <span className="text-[#7B7267]">Fee {item.commission_rate_pct}%</span>
                  <span className="text-sm font-bold text-[#3D6B47]">
                    {formatRupiah(Number(item.commission_amount_idr || 0))}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
