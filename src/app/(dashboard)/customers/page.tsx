import { Suspense } from 'react';
import { connection } from 'next/server';
import { CreateCustomerForm } from '@/components/customers/CreateCustomerForm';
import { CustomersList } from '@/components/customers/CustomersList';
import { getUserAccessRole } from '@/lib/auth/canManage';

async function CustomersContent() {
  await connection();
  const { canManage } = await getUserAccessRole();

  return (
    <div className="space-y-6">
      {canManage ? (
        <CreateCustomerForm />
      ) : (
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3 text-xs text-[#7B7267]">
          Mode lihat saja: Anda hanya dapat melihat data buyer tanpa mengubah atau menambah data.
        </div>
      )}
      <CustomersList />
    </div>
  );
}

export default function CustomersPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 pt-5 sm:px-6">
      <div>
        <h1 className="text-xl font-bold text-[#26211B]">Customers</h1>
        <p className="text-xs text-[#7B7267]">
          Database prospek buyer, kontak WhatsApp, rencana pembayaran, dan progres follow-up.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-32 animate-pulse rounded-3xl border border-[#E5DFD3] bg-white/70 p-4 text-xs text-[#7B7267]">
            Memuat data buyer...
          </div>
        }
      >
        <CustomersContent />
      </Suspense>
    </main>
  );
}
