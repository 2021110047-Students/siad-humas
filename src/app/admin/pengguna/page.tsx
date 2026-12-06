import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getDaftarPengguna } from '@/services/pengguna.service';
import PenggunaClient from '@/components/admin/pengguna/PenggunaClient';

export const metadata = {
  title: 'Manajemen Pengguna — SIAD Humas',
};

export default async function ManajemenPenggunaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const adminClient = createAdminClient();
  const { data: currentProfile } = await adminClient
    .from('profiles')
    .select('id, role, status')
    .eq('id', user.id)
    .single();

  if (
    !currentProfile ||
    currentProfile.role !== 'admin' ||
    currentProfile.status !== 'aktif'
  ) {
    redirect('/admin');
  }

  const { users, summary } = await getDaftarPengguna();

  return (
    <PenggunaClient
      users={users}
      summary={summary}
      currentUserId={user.id}
    />
  );
}
