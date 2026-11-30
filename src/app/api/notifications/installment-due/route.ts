import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const OWNER_WA_NUMBER = '6281231889956';

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const today = new Date().toISOString().slice(0, 10);

    const { data: dueItems, error } = await supabase
      .from('installment_schedules')
      .select(
        'id, booking_id, installment_no, due_date, amount_idr, status, last_notified_at, bookings(booking_code, customers(full_name, phone), units(unit_code, projects(name)))'
      )
      .neq('status', 'paid')
      .lte('due_date', today)
      .order('due_date', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const items = dueItems ?? [];
    if (items.length === 0) {
      return NextResponse.json({
        sentCount: 0,
        waUrl: null,
        message: 'Tidak ada angsuran yang jatuh tempo hari ini.',
      });
    }

    const formattedAlerts = items.map((row) => {
      const bk = Array.isArray(row.bookings) ? row.bookings[0] : row.bookings;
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
        scheduleId: row.id,
        bookingCode: bk?.booking_code ?? '-',
        customerName: cust?.full_name ?? 'Customer',
        customerPhone: cust?.phone ?? '-',
        projectName: proj?.name ?? '-',
        unitCode: unit?.unit_code ?? '-',
        installmentNo: row.installment_no,
        dueDate: row.due_date,
        amountIdr: Number(row.amount_idr || 0),
      };
    });

    const summaryLines = formattedAlerts.map(
      (a, idx) =>
        `${idx + 1}. *${a.customerName}* (${a.customerPhone})\n   Unit: ${a.projectName} - ${a.unitCode} (${a.bookingCode})\n   Angsuran #${a.installmentNo} | Jatuh tempo: ${a.dueDate}\n   Nominal: *Rp ${a.amountIdr.toLocaleString('id-ID')}*`
    );

    const waText = [
      `*NOTIFIKASI JATUH TEMPO ANGSURAN*`,
      `NDALEM PRABU PROPERTI (${today})`,
      ``,
      `Terdapat *${formattedAlerts.length} tagihan* yang sudah jatuh tempo:`,
      ``,
      ...summaryLines,
    ].join('\n');

    const waUrl = `https://wa.me/${OWNER_WA_NUMBER}?text=${encodeURIComponent(waText)}`;

    const ids = items.map((i) => i.id);
    await supabase
      .from('installment_schedules')
      .update({
        status: 'overdue',
        last_notified_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .in('id', ids);

    return NextResponse.json({
      sentCount: formattedAlerts.length,
      waUrl,
      alerts: formattedAlerts,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Terjadi kesalahan server';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
