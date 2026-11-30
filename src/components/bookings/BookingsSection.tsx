import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserAccessRole } from '@/lib/auth/canManage';
import { CreateBookingForm } from './CreateBookingForm';

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function BookingsSection({ customerId }: { customerId?: string }) {
  await connection();
  const supabase = await createClient();
  const { canManage } = await getUserAccessRole();

  const [{ data: customers }, { data: units }, { data: bookings, error }] = await Promise.all([
    supabase
      .from('customers')
      .select('id, full_name, phone')
      .order('full_name', { ascending: true }),
    supabase
      .from('units')
      .select('id, unit_code, unit_type, price_idr, status, projects(name)')
      .eq('status', 'available')
      .order('unit_code', { ascending: true }),
    supabase
      .from('bookings')
      .select(
        'id, booking_code, booking_date, booking_fee_idr, agreed_price_idr, payment_method, status, customers(full_name, phone), units(unit_code, unit_type, projects(name))'
      )
      .order('created_at', { ascending: false }),
  ]);

  const availableUnits = (units ?? []).map((u) => {
    const proj = Array.isArray(u.projects) ? u.projects[0] : u.projects;
    return {
      id: u.id,
      unit_code: u.unit_code,
      unit_type: u.unit_type,
      price_idr: Number(u.price_idr || 0),
      project_name: proj?.name ?? 'Project',
    };
  });

  return (
    <div className="space-y-6">
      {canManage ? (
        <CreateBookingForm
          customers={customers ?? []}
          availableUnits={availableUnits}
          defaultCustomerId={customerId}
        />
      ) : (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3 text-xs text-[#7B7267]">
          Mode lihat saja: Anda hanya dapat melihat riwayat booking tanpa menambah atau mengubah transaksi.
        </div>
      )}

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          Gagal memuat data bookings: {error.message}
        </p>
      ) : !bookings || bookings.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-6 text-center text-sm text-[#7B7267]">
          Belum ada transaksi booking tercatat.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {bookings.map((b) => {
            const cust = Array.isArray(b.customers) ? b.customers[0] : b.customers;
            const unit = Array.isArray(b.units) ? b.units[0] : b.units;
            const proj = unit?.projects
              ? Array.isArray(unit.projects)
                ? unit.projects[0]
                : unit.projects
              : null;

            return (
              <div
                key={b.id}
                className="space-y-2 rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-[#6B4E2E]">
                    {b.booking_code}
                  </span>
                  <span className="rounded-full bg-[#E7F2E9] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#3D6B47]">
                    {b.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#26211B]">
                  {cust?.full_name ?? 'Buyer'} ·{' '}
                  <span className="font-normal text-[#7B7267]">{cust?.phone}</span>
                </p>
                <p className="text-xs text-[#4C453C]">
                  Unit: <strong>{proj?.name ?? '-'}</strong> · {unit?.unit_code} ({unit?.unit_type})
                </p>
                <div className="flex items-center justify-between border-t border-[#F0ECE3] pt-2.5 text-xs">
                  <span className="text-[#7B7267]">
                    UTJ: {formatRupiah(Number(b.booking_fee_idr || 0))} ({b.payment_method})
                  </span>
                  <span className="font-bold text-[#3D6B47]">
                    {formatRupiah(Number(b.agreed_price_idr || 0))}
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
