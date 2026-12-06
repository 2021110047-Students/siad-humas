import { createAdminClient } from '@/lib/supabase/admin';

export type UserRole = 'admin' | 'staff';
export type UserStatus = 'aktif' | 'nonaktif';

export interface PenggunaItem {
  id: string;
  nama: string;
  username: string | null;
  email: string;
  role: UserRole | string;
  status: UserStatus | string;
  last_sign_in_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PenggunaSummary {
  total: number;
  admin: number;
  staff: number;
  aktif: number;
  nonaktif: number;
}

export async function getDaftarPengguna(): Promise<{
  users: PenggunaItem[];
  summary: PenggunaSummary;
}> {
  const adminClient = createAdminClient();

  const [profilesRes, authRes] = await Promise.all([
    adminClient
      .from('profiles')
      .select('id, nama, username, role, status, created_at, updated_at')
      .order('created_at', { ascending: false }),
    adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    }),
  ]);

  if (profilesRes.error) {
    throw new Error(`Gagal memuat data profil pengguna: ${profilesRes.error.message}`);
  }

  if (authRes.error) {
    throw new Error(`Gagal memuat data autentikasi pengguna: ${authRes.error.message}`);
  }

  const authMap = new Map<
    string,
    { email: string; last_sign_in_at: string | null }
  >();

  for (const authUser of authRes.data.users ?? []) {
    authMap.set(authUser.id, {
      email: authUser.email ?? '-',
      last_sign_in_at: authUser.last_sign_in_at ?? null,
    });
  }

  const users: PenggunaItem[] = (profilesRes.data ?? []).map((profile) => {
    const authInfo = authMap.get(profile.id);
    return {
      id: profile.id,
      nama: profile.nama,
      username: profile.username,
      email: authInfo?.email ?? '-',
      role: profile.role,
      status: profile.status,
      last_sign_in_at: authInfo?.last_sign_in_at ?? null,
      created_at: profile.created_at,
      updated_at: profile.updated_at,
    };
  });

  const summary: PenggunaSummary = {
    total: users.length,
    admin: users.filter((u) => u.role === 'admin').length,
    staff: users.filter((u) => u.role !== 'admin').length,
    aktif: users.filter((u) => u.status === 'aktif').length,
    nonaktif: users.filter((u) => u.status !== 'aktif').length,
  };

  return { users, summary };
}