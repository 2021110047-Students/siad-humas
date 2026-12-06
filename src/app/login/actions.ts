'use server';

import { redirect } from 'next/navigation';
import { loginSchema } from '@/lib/validations/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface LoginActionState {
  error?: string;
  redirectTo?: '/admin' | '/dashboard';
}

type LoginPayload = {
  identifier: string;
  password: string;
};

export async function loginAction(
  payloadOrState: LoginPayload | LoginActionState,
  formData?: FormData
): Promise<LoginActionState> {
  const rawData =
    formData instanceof FormData
      ? {
          identifier: formData.get('identifier'),
          password: formData.get('password'),
        }
      : payloadOrState;

  const parsed = loginSchema.safeParse(rawData);

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Input login tidak valid.',
    };
  }

  const identifier = parsed.data.identifier.trim();
  const password = parsed.data.password;

  let emailToUse = identifier;

  // Jika input bukan email, cari email berdasarkan username menggunakan Admin Client (bypass RLS)
  if (!identifier.includes('@')) {
    const adminSupabase = createAdminClient();
    const escapedIdentifier = identifier
      .trim()
      .replace(/[\\%_]/g, (char) => `\\${char}`);

    const { data: profile, error: profileError } = await adminSupabase
      .from('profiles')
      .select('id, status')
      .ilike('username', escapedIdentifier)
      .maybeSingle();

    if (profileError) {
      console.error('[LOGIN_PROFILE_LOOKUP_ERROR]', profileError.message);
      return {
        error: 'Gagal memverifikasi username. Periksa konfigurasi server.',
      };
    }

    if (!profile) {
      return { error: 'Username atau password yang Anda masukkan salah.' };
    }

    if (profile.status !== 'aktif') {
      return { error: 'Akun Anda berstatus nonaktif. Hubungi Admin Humas.' };
    }

    const { data: authUserData, error: authUserError } =
      await adminSupabase.auth.admin.getUserById(profile.id);

    if (authUserError || !authUserData?.user?.email) {
      console.error('[LOGIN_AUTH_LOOKUP_ERROR]', authUserError?.message);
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
    console.error('[LOGIN_SIGNIN_ERROR]', signInError?.message);
    return { error: 'Username atau password yang Anda masukkan salah.' };
  }

  const { data: userProfile } = await supabase
    .from('profiles')
    .select('role, status')
    .eq('id', signInData.user.id)
    .maybeSingle();

  if (!userProfile || userProfile.status !== 'aktif') {
    await supabase.auth.signOut();
    return { error: 'Akun Anda tidak aktif atau belum terdaftar di sistem.' };
  }

  const adminSupabase = createAdminClient();
  await adminSupabase.from('log_aktivitas').insert({
    user_id: signInData.user.id,
    aktivitas: 'Login Sistem',
    keterangan: `${userProfile.role === 'admin' ? 'Admin' : 'Staff'} masuk ke sistem (${identifier})`,
  });

  if (userProfile.role === 'admin') {
    // Keluarkan sesi admin di perangkat lain agar hanya 1 perangkat yang aktif
    await supabase.auth.signOut({ scope: 'others' });
    redirect('/admin');
  }

  redirect('/dashboard');
}

export async function logoutAction() {
  const supabase = await createClient();
  // Hanya akhiri sesi pada perangkat yang sedang digunakan
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/login');
}