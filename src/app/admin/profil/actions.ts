'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface ProfilActionResult {
  success: boolean;
  message: string;
}

export async function updateOwnProfileAction(input: {
  nama: string;
  username: string;
}): Promise<ProfilActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: 'Sesi login berakhir. Silakan masuk kembali.' };
  }

  const nama = input.nama.trim();
  const username = input.username.trim().toLowerCase();

  if (nama.length < 3) {
    return { success: false, message: 'Nama lengkap minimal 3 karakter.' };
  }

  if (!/^[a-z0-9._]{3,30}$/.test(username)) {
    return {
      success: false,
      message: 'Username harus 3–30 karakter (huruf kecil, angka, titik, atau underscore).',
    };
  }

  const adminClient = createAdminClient();

  const { data: duplicate } = await adminClient
    .from('profiles')
    .select('id')
    .eq('username', username)
    .neq('id', user.id)
    .maybeSingle();

  if (duplicate) {
    return { success: false, message: `Username "@${username}" sudah digunakan.` };
  }

  const { error: profileError } = await adminClient
    .from('profiles')
    .update({ nama, username })
    .eq('id', user.id);

  if (profileError) {
    return {
      success: false,
      message: `Gagal memperbarui profil: ${profileError.message}`,
    };
  }

  await adminClient.auth.admin.updateUserById(user.id, {
    user_metadata: { nama, username },
  });

  await adminClient.from('log_aktivitas').insert({
    user_id: user.id,
    aktivitas: 'Ubah Profil',
    keterangan: `Memperbarui informasi profil (${nama} / @${username})`,
  });

  revalidatePath('/admin', 'layout');
  revalidatePath('/admin/profil');

  return { success: true, message: 'Informasi profil berhasil diperbarui.' };
}

export async function changeOwnPasswordAction(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<ProfilActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return { success: false, message: 'Sesi login berakhir. Silakan masuk kembali.' };
  }

  if (input.newPassword.length < 8) {
    return { success: false, message: 'Password baru minimal 8 karakter.' };
  }

  if (input.currentPassword === input.newPassword) {
    return {
      success: false,
      message: 'Password baru tidak boleh sama dengan password saat ini.',
    };
  }

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: input.currentPassword,
  });

  if (verifyError) {
    return { success: false, message: 'Password saat ini tidak sesuai.' };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: input.newPassword,
  });

  if (updateError) {
    return {
      success: false,
      message: `Gagal mengubah password: ${updateError.message}`,
    };
  }

  const adminClient = createAdminClient();
  await adminClient.from('log_aktivitas').insert({
    user_id: user.id,
    aktivitas: 'Ubah Password',
    keterangan: 'Mengubah password akun secara mandiri',
  });

  return { success: true, message: 'Password akun Anda berhasil diperbarui.' };
}