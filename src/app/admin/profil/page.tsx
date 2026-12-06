import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import ProfilClient from '@/components/admin/profil/ProfilClient';

export const metadata = {
  title: 'Profil Saya — SIAD Humas',
};

export default async function ProfilPage() {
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
    .select('id, nama, username, role, status, created_at')
    .eq('id', user.id)
    .single();

  if (!profile) {
    redirect('/login');
  }

  return (
    <ProfilClient
      profile={{
        id: profile.id,
        nama: profile.nama,
        username: profile.username ?? '',
        email: user.email ?? '-',
        role: profile.role,
        status: profile.status,
        created_at: profile.created_at,
      }}
    />
  );
}