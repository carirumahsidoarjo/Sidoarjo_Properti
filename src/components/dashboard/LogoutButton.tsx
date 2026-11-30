'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setLoading(false);
    router.push('/login');
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2DDD2] bg-[#FAF8F4] px-3.5 py-1.5 text-xs font-medium text-[#5C4632] shadow-2xs transition hover:border-[#C8B9A6] hover:bg-[#EFECE4] disabled:opacity-50"
    >
      <LogOut className="h-3.5 w-3.5 text-[#8A5A2B]" />
      <span>{loading ? 'Keluar...' : 'Keluar'}</span>
    </button>
  );
}
