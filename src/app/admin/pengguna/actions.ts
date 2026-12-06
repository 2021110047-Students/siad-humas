'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface ActionResult {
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
      error: 'Akses ditolak. Hanya Admin Humas aktif yang dapat mengelola pengguna.',
    };
  }

  return { ok: true, currentUserId: user.id, adminClient };
}

function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

function isValidUsername(username: string): boolean {
  return /^[a-z0-9._]{3,30}$/.test(username);
}

export async function createUserAction(input: {
  nama: string;
  username: string;
  email: string;
  password: string;
  role: 'admin' | 'staff';
  status: 'aktif' | 'nonaktif';
}): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, message: auth.error };

  const nama = input.nama.trim();
  const username = normalizeUsername(input.username);
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  const role = input.role === 'admin' ? 'admin' : 'staff';
  const status = input.status === 'nonaktif' ? 'nonaktif' : 'aktif';

  if (nama.length < 3) {
    return { success: false, message: 'Nama lengkap minimal 3 karakter.' };
  }
  if (!isValidUsername(username)) {
    return {
      success: false,
      message: 'Username harus 3–30 karakter (huruf kecil, angka, titik, atau garis bawah).',
    };
  }
  if (!email.includes('@')) {
    return { success: false, message: 'Format alamat email tidak valid.' };
  }
  if (password.length < 8) {
    return { success: false, message: 'Password sementara minimal 8 karakter.' };
  }

  const { data: existingUsername } = await auth.adminClient
    .from('profiles')
    .select('id')
    .eq('username', username)
    .maybeSingle();

  if (existingUsername) {
    return { success: false, message: `Username "@${username}" sudah digunakan.` };
  }

  const { data: createdAuth, error: createAuthError } =
    await auth.adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      ban_duration: status === 'nonaktif' ? '876000h' : 'none',
      user_metadata: {
        nama,
        username,
        role,
      },
    });

  if (createAuthError || !createdAuth.user) {
    const msg = createAuthError?.message?.toLowerCase().includes('already')
      ? 'Alamat email sudah terdaftar di sistem.'
      : createAuthError?.message || 'Gagal membuat akun autentikasi.';
    return { success: false, message: msg };
  }

  const newUserId = createdAuth.user.id;

  const { error: profileError } = await auth.adminClient
    .from('profiles')
    .upsert(
      {
        id: newUserId,
        nama,
        username,
        role,
        status,
      },
      { onConflict: 'id' }
    );

  if (profileError) {
    await auth.adminClient.auth.admin.deleteUser(newUserId);
    return {
      success: false,
      message: `Gagal menyimpan profil pengguna: ${profileError.message}`,
    };
  }

  await auth.adminClient.from('log_aktivitas').insert({
    user_id: auth.currentUserId,
    aktivitas: 'Tambah Pengguna',
    keterangan: `Menambahkan akun "${nama}" (@${username}) sebagai ${role}`,
  });

  revalidatePath('/admin');
  revalidatePath('/admin/pengguna');
  revalidatePath('/admin/log-aktivitas');

  return {
    success: true,
    message: `Akun "${nama}" (@${username}) berhasil dibuat.`,
  };
}

export async function updateUserAction(input: {
  id: string;
  nama: string;
  username: string;
  email: string;
  role: 'admin' | 'staff';
  status: 'aktif' | 'nonaktif';
}): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, message: auth.error };

  const nama = input.nama.trim();
  const username = normalizeUsername(input.username);
  const email = input.email.trim().toLowerCase();
  const role = input.role === 'admin' ? 'admin' : 'staff';
  const status = input.status === 'nonaktif' ? 'nonaktif' : 'aktif';

  if (nama.length < 3) {
    return { success: false, message: 'Nama lengkap minimal 3 karakter.' };
  }
  if (!isValidUsername(username)) {
    return {
      success: false,
      message: 'Username harus 3–30 karakter (huruf kecil, angka, titik, atau garis bawah).',
    };
  }
  if (!email.includes('@')) {
    return { success: false, message: 'Format alamat email tidak valid.' };
  }

  if (input.id === auth.currentUserId && (role !== 'admin' || status !== 'aktif')) {
    return {
      success: false,
      message: 'Anda tidak dapat menurunkan role atau menonaktifkan akun Anda sendiri.',
    };
  }

  const { data: duplicateUser } = await auth.adminClient
    .from('profiles')
    .select('id')
    .eq('username', username)
    .neq('id', input.id)
    .maybeSingle();

  if (duplicateUser) {
    return { success: false, message: `Username "@${username}" sudah dipakai akun lain.` };
  }

  const { error: authUpdateError } =
    await auth.adminClient.auth.admin.updateUserById(input.id, {
      email,
      email_confirm: true,
      ban_duration: status === 'nonaktif' ? '876000h' : 'none',
      user_metadata: {
        nama,
        username,
        role,
      },
    });

  if (authUpdateError) {
    return {
      success: false,
      message: `Gagal memperbarui akun autentikasi: ${authUpdateError.message}`,
    };
  }

  const { error: profileUpdateError } = await auth.adminClient
    .from('profiles')
    .update({
      nama,
      username,
      role,
      status,
    })
    .eq('id', input.id);

  if (profileUpdateError) {
    return {
      success: false,
      message: `Gagal memperbarui profil pengguna: ${profileUpdateError.message}`,
    };
  }

  await auth.adminClient.from('log_aktivitas').insert({
    user_id: auth.currentUserId,
    aktivitas: 'Ubah Pengguna',
    keterangan: `Memperbarui data pengguna "${nama}" (@${username})`,
  });

  revalidatePath('/admin');
  revalidatePath('/admin/pengguna');
  revalidatePath('/admin/log-aktivitas');

  return {
    success: true,
    message: `Data pengguna "${nama}" berhasil diperbarui.`,
  };
}

export async function resetUserPasswordAction(input: {
  id: string;
  newPassword: string;
}): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, message: auth.error };

  if (input.newPassword.length < 8) {
    return { success: false, message: 'Password baru minimal 8 karakter.' };
  }

  const { error } = await auth.adminClient.auth.admin.updateUserById(input.id, {
    password: input.newPassword,
  });

  if (error) {
    return {
      success: false,
      message: `Gagal mengatur ulang password: ${error.message}`,
    };
  }

  await auth.adminClient.from('log_aktivitas').insert({
    user_id: auth.currentUserId,
    aktivitas: 'Reset Password',
    keterangan: `Mengatur ulang password pengguna (ID: ${input.id})`,
  });

  revalidatePath('/admin/log-aktivitas');

  return {
    success: true,
    message: 'Password pengguna berhasil diperbarui.',
  };
}

export async function toggleUserStatusAction(
  userId: string,
  nextStatus: 'aktif' | 'nonaktif'
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, message: auth.error };

  if (userId === auth.currentUserId && nextStatus === 'nonaktif') {
    return {
      success: false,
      message: 'Anda tidak dapat menonaktifkan akun yang sedang Anda gunakan.',
    };
  }

  const { error: authError } = await auth.adminClient.auth.admin.updateUserById(
    userId,
    {
      ban_duration: nextStatus === 'nonaktif' ? '876000h' : 'none',
    }
  );

  if (authError) {
    return {
      success: false,
      message: `Gagal mengubah status akses login: ${authError.message}`,
    };
  }

  const { error: profileError } = await auth.adminClient
    .from('profiles')
    .update({ status: nextStatus })
    .eq('id', userId);

  if (profileError) {
    return {
      success: false,
      message: `Gagal memperbarui status profil: ${profileError.message}`,
    };
  }

  await auth.adminClient.from('log_aktivitas').insert({
    user_id: auth.currentUserId,
    aktivitas: 'Ubah Status Pengguna',
    keterangan: `Mengubah status pengguna (ID: ${userId}) menjadi ${nextStatus}`,
  });

  revalidatePath('/admin');
  revalidatePath('/admin/pengguna');
  revalidatePath('/admin/log-aktivitas');

  return {
    success: true,
    message:
      nextStatus === 'aktif'
        ? 'Akun pengguna berhasil diaktifkan kembali.'
        : 'Akun pengguna berhasil dinonaktifkan.',
  };
}

export async function deleteUserAction(userId: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, message: auth.error };

  if (userId === auth.currentUserId) {
    return {
      success: false,
      message: 'Anda tidak dapat menghapus akun Anda sendiri.',
    };
  }

  const { error: profileError } = await auth.adminClient
    .from('profiles')
    .delete()
    .eq('id', userId);

  if (profileError) {
    const isForeignKey =
      profileError.code === '23503' ||
      profileError.message.toLowerCase().includes('foreign key');
    return {
      success: false,
      message: isForeignKey
        ? 'Pengguna tidak dapat dihapus karena masih memiliki riwayat kegiatan/dokumentasi. Silakan nonaktifkan akun ini sebagai gantinya.'
        : `Gagal menghapus profil pengguna: ${profileError.message}`,
    };
  }

  const { error: authDeleteError } =
    await auth.adminClient.auth.admin.deleteUser(userId);

  if (authDeleteError) {
    return {
      success: false,
      message: `Profil terhapus, namun gagal menghapus kredensial Auth: ${authDeleteError.message}`,
    };
  }

  await auth.adminClient.from('log_aktivitas').insert({
    user_id: auth.currentUserId,
    aktivitas: 'Hapus Pengguna',
    keterangan: `Menghapus akun pengguna (ID: ${userId})`,
  });

  revalidatePath('/admin');
  revalidatePath('/admin/pengguna');
  revalidatePath('/admin/log-aktivitas');

  return {
    success: true,
    message: 'Akun pengguna berhasil dihapus secara permanen.',
  };
}