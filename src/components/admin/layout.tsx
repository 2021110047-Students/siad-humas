import { requireAdmin } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { AdminShell } from '@/components/admin/AdminShell';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { email, profile } = await requireAdmin();
  const supabase = await createClient();

  const { data: pengaturan } = await supabase
    .from('pengaturan')
    .select('nama_instansi')
    .limit(1)
    .maybeSingle();

  const namaInstansi = pengaturan?.nama_instansi || 'Instansi Pemerintah';

  return (
    <AdminShell
      adminNama={profile.nama}
      adminEmail={email}
      namaInstansi={namaInstansi}
    >
      {children}
    </AdminShell>
  );
}