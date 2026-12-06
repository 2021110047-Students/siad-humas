'use server';

import { revalidatePath } from 'next/cache';
import { requireActiveUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface StaffActionResult {
  success: boolean;
  message: string;
}

export async function updateStaffProfileAction(input: {
  nama: string;
  username: string;
}): Promise<StaffActionResult> {
  const { profile } = await requireActiveUser();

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
    .neq('id', profile.id)
    .maybeSingle();

  if (duplicate) {
    return { success: false, message: `Username "@${username}" sudah digunakan.` };
  }

  const { error: updateError } = await adminClient
    .from('profiles')
    .update({ nama, username })
    .eq('id', profile.id);

  if (updateError) {
    return {
      success: false,
      message: `Gagal memperbarui profil: ${updateError.message}`,
    };
  }

  await adminClient.auth.admin.updateUserById(profile.id, {
    user_metadata: { nama, username },
  });

  await adminClient.from('log_aktivitas').insert({
    user_id: profile.id,
    aktivitas: 'Ubah Profil',
    keterangan: `Memperbarui profil Staff (${nama} / @${username})`,
  });

  revalidatePath('/dashboard');

  return { success: true, message: 'Profil akun Anda berhasil diperbarui.' };
}

export async function changeStaffPasswordAction(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<StaffActionResult> {
  const { email, profile } = await requireActiveUser();

  if (input.newPassword.length < 8) {
    return { success: false, message: 'Password baru minimal 8 karakter.' };
  }

  if (input.currentPassword === input.newPassword) {
    return {
      success: false,
      message: 'Password baru tidak boleh sama dengan password lama.',
    };
  }

  const supabase = await createClient();
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email,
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
      message: `Gagal memperbarui password: ${updateError.message}`,
    };
  }

  const adminClient = createAdminClient();
  await adminClient.from('log_aktivitas').insert({
    user_id: profile.id,
    aktivitas: 'Ubah Password',
    keterangan: 'Mengubah password akun Staff secara mandiri',
  });

  return { success: true, message: 'Password Anda berhasil diperbarui.' };
}