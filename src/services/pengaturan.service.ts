import { createAdminClient } from '@/lib/supabase/admin';

export interface PengaturanInstansi {
  id: string | null;
  nama_instansi: string;
  logo: string;
  website: string;
  instagram: string;
  facebook: string;
  youtube: string;
}

export async function getPengaturanInstansi(): Promise<PengaturanInstansi> {
  const adminClient = createAdminClient();

  const { data, error } = await adminClient
    .from('pengaturan')
    .select('id, nama_instansi, logo, website, instagram, facebook, youtube')
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return {
      id: null,
      nama_instansi: 'Instansi Pemerintah',
      logo: '',
      website: '',
      instagram: '',
      facebook: '',
      youtube: '',
    };
  }

  return {
    id: data.id ?? null,
    nama_instansi: data.nama_instansi ?? 'Instansi Pemerintah',
    logo: data.logo ?? '',
    website: data.website ?? '',
    instagram: data.instagram ?? '',
    facebook: data.facebook ?? '',
    youtube: data.youtube ?? '',
  };
}