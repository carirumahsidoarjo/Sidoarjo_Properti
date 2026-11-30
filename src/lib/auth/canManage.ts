import { createClient } from '@/lib/supabase/server';

export async function getUserAccessRole() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, role: 'viewer' as const, canManage: false };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  const role = profile?.role ?? 'viewer';
  const canManage =
    profile?.is_active !== false && ['owner', 'admin', 'agent'].includes(role);

  return { user, role, canManage };
}
