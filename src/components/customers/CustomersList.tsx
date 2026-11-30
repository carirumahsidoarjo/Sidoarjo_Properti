import Link from 'next/link';
import { connection } from 'next/server';
import { Phone, MapPin } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export async function CustomersList() {
  await connection();
  const supabase = await createClient();

  const { data: customers, error } = await supabase
    .from('customers')
    .select('id, full_name, phone, domicile, payment_plan, stage, notes, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <p className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
        Gagal memuat data customers: {error.message}
      </p>
    );
  }

  if (!customers || customers.length === 0) {
    return (
      <div className="rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-6 text-center text-sm text-[#7B7267]">
        Belum ada data buyer terdaftar. Tambahkan prospek pertama Anda di atas.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {customers.map((customer) => (
        <div
          key={customer.id}
          className="flex flex-col justify-between rounded-3xl border border-[#E5DFD3] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-[#26211B]">{customer.full_name}</h3>
              <span className="rounded-full bg-[#F3EFE6] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#6B4E2E]">
                {customer.stage}
              </span>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-[#4C453C]">
              <Phone className="h-3.5 w-3.5 text-[#3D7A7A]" />
              {customer.phone} · <span className="font-medium">{customer.payment_plan}</span>
            </p>
            {customer.domicile && (
              <p className="inline-flex items-center gap-1 text-xs text-[#7B7267]">
                <MapPin className="h-3 w-3 text-[#C47A3A]" />
                {customer.domicile}
              </p>
            )}
            {customer.notes && (
              <p className="text-xs text-[#6E665C]">{customer.notes}</p>
            )}
          </div>
          <div className="mt-4 flex justify-end border-t border-[#F0ECE3] pt-3">
            <Link
              href={`/bookings?customerId=${customer.id}`}
              className="text-xs font-semibold text-[#6B4E2E] hover:underline"
            >
              Lanjut Booking Unit →
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
