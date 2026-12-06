'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { loginSchema, type LoginInput } from '@/lib/validations/auth';

export interface LoginActionResult {
  error?: string;
  redirectTo?: string;
}

export async function loginAction(
  values: LoginInput
): Promise<LoginActionResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Data login tidak valid.',
    };
  }

  const { identifier, password } = parsed.data;
  let emailToUse = identifier.toLowerCase();

  // Jika input bukan format email (tidak mengandung '@'), cari email berdasarkan username di server
  if (!identifier.includes('@')) {
    const adminClient = createAdminClient();
    const { data: profileMatch, error: lookupError } = await adminClient
      .from('profiles')
      .select('id, status')
      .ilike('username', identifier)
      .maybeSingle();

    if (lookupError || !profileMatch) {
      return { error: 'Username atau password yang Anda masukkan salah.' };
    }

    if (profileMatch.status !== 'aktif') {
      return {
        error: 'Akun Anda berstatus nonaktif. Silakan hubungi Admin Humas.',
      };
    }

    const { data: authUserData, error: authLookupError } =
      await adminClient.auth.admin.getUserById(profileMatch.id);

    if (authLookupError || !authUserData.user?.email) {
      return { error: 'Username atau password yang Anda masukkan salah.' };
    }

    emailToUse = authUserData.user.email;
  }

  const supabase = await createClient();
  const { data: signInData, error: signInError } =
    await supabase.auth.signInWithPassword({
      email: emailToUse,
      password,
    });

  if (signInError || !signInData.user) {
    return { error: 'Email/username atau password yang Anda masukkan salah.' };
  }

  // Ambil role dan status akun dari tabel profiles
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, role, status')
    .eq('id', signInData.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      error: 'Profil pengguna tidak ditemukan. Silakan hubungi Admin Humas.',
    };
  }

  if (profile.status !== 'aktif') {
    await supabase.auth.signOut();
    return {
      error: 'Akun Anda berstatus nonaktif. Silakan hubungi Admin Humas.',
    };
  }

  // Catat aktivitas login jika pengguna adalah Admin Humas
  if (profile.role === 'admin') {
    await supabase.from('log_aktivitas').insert({
      user_id: profile.id,
      aktivitas: 'Login Sistem',
      keterangan: 'Admin berhasil masuk ke dashboard SIAD Humas.',
    });
  }

  return {
    redirectTo: profile.role === 'admin' ? '/admin' : '/dashboard',
  };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}