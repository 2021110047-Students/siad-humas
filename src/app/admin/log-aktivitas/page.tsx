import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getLogAktivitasList } from '@/services/log.service';
import LogAktivitasClient from '@/components/admin/log-aktivitas/LogAktivitasClient';

export const metadata = {
  title: 'Log Aktivitas — SIAD Humas',
};

export default async function LogAktivitasPage() {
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

  const { logs, summary } = await getLogAktivitasList();

  return <LogAktivitasClient logs={logs} summary={summary} />;
}