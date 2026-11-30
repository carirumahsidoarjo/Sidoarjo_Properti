import { Suspense } from 'react';
import { CreateCustomerForm } from '@/components/customers/CreateCustomerForm';
import { CustomersList } from '@/components/customers/CustomersList';

export default function CustomersPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 pt-5 sm:px-6">
      <div>
        <h1 className="text-xl font-bold text-[#26211B]">Customers</h1>
        <p className="text-xs text-[#7B7267]">
          Database prospek buyer, kontak WhatsApp, rencana pembayaran, dan progres follow-up.
        </p>
      </div>

      <CreateCustomerForm />

      <Suspense
        fallback={
          <div className="h-32 animate-pulse rounded-3xl border border-[#E5DFD3] bg-white/70 p-4 text-xs text-[#7B7267]">
            Memuat data buyer...
          </div>
        }
      >
        <CustomersList />
      </Suspense>
    </main>
  );
}
