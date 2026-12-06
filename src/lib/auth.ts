import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/types/database';

/**
 * Mengambil data sesi user yang sedang login beserta profilnya dari tabel profiles.
 * Mengembalikan null jika belum login atau profil tidak ditemukan.
 */
export async function getCurrentUserProfile(): Promise<{
  email: string;
  profile: Profile;
} | null> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    return null;
  }

  return {
    email: user.email ?? '',
    profile: profile as Profile,
  };
}

/**
 * Mewajibkan pengguna sudah login dan berstatus 'aktif'.
 * Digunakan untuk melindungi halaman dan operasi User Internal maupun Admin.
 */
export async function requireActiveUser() {
  const current = await getCurrentUserProfile();

  if (!current) {
    redirect('/login');
  }

  if (current.profile.status !== 'aktif') {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: 'local' });
    redirect('/login?error=inactive');
  }

  return current;
}

/**
 * Mewajibkan pengguna adalah Admin Humas yang aktif.
 * Digunakan untuk melindungi seluruh rute /admin dan operasi khusus admin.
 */
export async function requireAdmin() {
  const current = await requireActiveUser();

  if (current.profile.role !== 'admin') {
    redirect('/dashboard');
  }

  return current;
}