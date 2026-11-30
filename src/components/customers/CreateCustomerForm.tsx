'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function CreateCustomerForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [domicile, setDomicile] = useState('');
  const [paymentPlan, setPaymentPlan] = useState('KPR');
  const [stage, setStage] = useState<'lead' | 'survey' | 'negotiation' | 'closing'>('lead');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from('customers').insert({
      full_name: fullName.trim(),
      phone: phone.trim(),
      domicile: domicile.trim() || null,
      payment_plan: paymentPlan,
      stage,
      notes: notes.trim() || null,
      assigned_agent_id: user?.id ?? null,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setFullName('');
    setPhone('');
    setDomicile('');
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
      <h2 className="text-sm font-bold text-[#26211B]">Tambah Data Buyer / Prospek</h2>
      {errorMsg && (
        <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-700">{errorMsg}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="text"
          required
          placeholder="Nama lengkap buyer"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className={inputClass}
        />
        <input
          type="tel"
          required
          placeholder="No. WhatsApp (08xxx)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputClass}
        />
        <input
          type="text"
          placeholder="Domisili (misal: Waru, Sidoarjo)"
          value={domicile}
          onChange={(e) => setDomicile(e.target.value)}
          className={inputClass}
        />
        <select
          value={paymentPlan}
          onChange={(e) => setPaymentPlan(e.target.value)}
          className={inputClass}
        >
          <option value="KPR">Rencana: KPR Bank</option>
          <option value="Cash Keras">Rencana: Cash Keras</option>
          <option value="Cash Bertahap">Rencana: Cash Bertahap / Inhouse</option>
        </select>
        <select
          value={stage}
          onChange={(e) =>
            setStage(e.target.value as 'lead' | 'survey' | 'negotiation' | 'closing')
          }
          className={inputClass}
        >
          <option value="lead">Stage: Lead Baru</option>
          <option value="survey">Stage: Jadwal / Sudah Survei</option>
          <option value="negotiation">Stage: Negosiasi / Pemberkasan</option>
          <option value="closing">Stage: Siap Booking / Closing</option>
        </select>
        <input
          type="text"
          placeholder="Catatan kebutuhan (tipe / budget)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-full bg-[#4E3824] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#3A291A] disabled:opacity-50"
      >
        {loading ? 'Menyimpan...' : 'Simpan Buyer'}
      </button>
    </form>
  );
}
