import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single();

  const renderedAt = Date.now();

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-4xl space-y-4">
        <h1 className="text-2xl font-semibold">NDALEM PRABU Dashboard</h1>
        <p className="text-sm text-slate-300">
          Login berhasil sebagai{' '}
          <span className="font-medium text-emerald-400">
            {profile?.full_name || user.email}
          </span>{' '}
          ({profile?.role || 'agent'}).
        </p>
        <p className="text-xs text-slate-500">Sync timestamp: {renderedAt}</p>
      </div>
    </main>
  );
}
