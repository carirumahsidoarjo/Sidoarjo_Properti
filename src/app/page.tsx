import Link from "next/link";

const modules = [
  ["Proyek Perumahan", "/projects", "Kelola semua proyek"],
  ["Unit Rumah", "/units", "Stok dan status unit"],
  ["Customer CRM", "/customers", "Database pelanggan"],
  ["Booking", "/bookings", "Reservasi unit"],
  ["Penjualan", "/sales", "Transaksi properti"],
  ["Pembayaran", "/payments", "DP, cicilan dan KPR"],
  ["Keuangan", "/finance", "Pemasukan dan pengeluaran"],
  ["Komisi Marketing", "/commissions", "Komisi penjualan"],
  ["Laporan", "/reports", "Rekap bisnis"],
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-6 py-5">
        <h1 className="text-2xl font-bold tracking-tight">
          PROPERTY <span className="text-emerald-400">HUB</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Property Developer Management System
        </p>
      </header>

      <section className="mx-auto max-w-7xl p-6">
        <h2 className="text-xl font-semibold">
          Dashboard Management
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Sistem administrasi developer properti
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Total Proyek", "0"],
            ["Total Unit", "0"],
            ["Customer", "0"],
            ["Penjualan", "Rp 0"],
          ].map(([label, value]) => (
            <div key={label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-3 text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <h3 className="mb-4 mt-9 font-semibold">
          Modul Aplikasi
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map(([name, href, description]) => (
            <Link key={href} href={href}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:border-emerald-500">
              <h4 className="font-semibold">{name}</h4>
              <p className="mt-2 text-sm text-slate-400">
                {description}
              </p>
              <span className="mt-4 inline-block text-sm text-emerald-400">
                Buka modul →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
