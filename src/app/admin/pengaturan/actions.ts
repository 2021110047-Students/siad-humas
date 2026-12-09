'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface PengaturanActionResult {
  success: boolean;
  message: string;
}

type RequireAdminResult =
  | { ok: false; error: string }
  | {
      ok: true;
      currentUserId: string;
      adminClient: ReturnType<typeof createAdminClient>;
    };

async function requireAdmin(): Promise<RequireAdminResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { ok: false, error: 'Sesi login berakhir. Silakan masuk kembali.' };
  }

  const adminClient = createAdminClient();
  const { data: profile, error: profileError } = await adminClient
    .from('profiles')
    .select('id, role, status')
    .eq('id', user.id)
    .single();

  if (
    profileError ||
    !profile ||
    profile.role !== 'admin' ||
    profile.status !== 'aktif'
  ) {
    return {
      ok: false,
      error:
        'Akses ditolak. Hanya Admin Humas aktif yang dapat mengubah pengaturan instansi.',
    };
  }

  return { ok: true, currentUserId: user.id, adminClient };
}

export async function updatePengaturanAction(input: {
  nama_instansi: string;
  logo: string;
  website: string;
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
  threads: string;
}): Promise<PengaturanActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, message: auth.error };

  const namaInstansi = input.nama_instansi.trim();
  const logo = input.logo.trim();
  const website = input.website.trim();
  const instagram = input.instagram.trim();
  const facebook = input.facebook.trim();
  const youtube = input.youtube.trim();
  const tiktok = input.tiktok.trim();
  const threads = input.threads.trim();

  if (namaInstansi.length < 3) {
    return {
      success: false,
      message: 'Nama instansi minimal 3 karakter.',
    };
  }

  const payload = {
    nama_instansi: namaInstansi,
    logo: logo || null,
    website: website || null,
    instagram: instagram || null,
    facebook: facebook || null,
    youtube: youtube || null,
    tiktok: tiktok || null,
    threads: threads || null,
  };

  const { data: existing } = await auth.adminClient
    .from('pengaturan')
    .select('id')
    .limit(1)
    .maybeSingle();

  if (existing?.id) {
    const { error: updateError } = await auth.adminClient
      .from('pengaturan')
      .update(payload)
      .eq('id', existing.id);

    if (updateError) {
      return {
        success: false,
        message: `Gagal memperbarui pengaturan instansi: ${updateError.message}`,
      };
    }
  } else {
    const { error: insertError } = await auth.adminClient
      .from('pengaturan')
      .insert(payload);

    if (insertError) {
      return {
        success: false,
        message: `Gagal menyimpan pengaturan instansi: ${insertError.message}`,
      };
    }
  }

  await auth.adminClient.from('log_aktivitas').insert({
    user_id: auth.currentUserId,
    aktivitas: 'Ubah Pengaturan Instansi',
    keterangan: `Memperbarui profil & kanal resmi instansi "${namaInstansi}"`,
  });

  revalidatePath('/admin', 'layout');
  revalidatePath('/admin/pengaturan');
  revalidatePath('/admin/log-aktivitas');
  revalidatePath('/dashboard');
  revalidatePath('/login');

  return {
    success: true,
    message: 'Pengaturan instansi berhasil disimpan.',
  };
}