import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getPengaturanInstansi } from '@/services/pengaturan.service';
import PengaturanClient from '@/components/admin/pengaturan/PengaturanClient';

export const metadata = {
  title: 'Pengaturan Instansi — SIAD Humas',
};

export default async function PengaturanPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const adminClient = createAdminClient();
  const { data: profile } = await adminClient
    .from('profiles')
    .select('role, status')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin' || profile.status !== 'aktif') {
    redirect('/admin');
  }

  const pengaturan = await getPengaturanInstansi();

  return <PengaturanClient initialData={pengaturan} />;
}