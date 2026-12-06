import { createAdminClient } from '@/lib/supabase/admin';

export interface LogAktivitasItem {
  id: string;
  user_id: string;
  aktivitas: string;
  keterangan: string | null;
  created_at: string;
  user_nama: string;
  user_username: string | null;
  user_role: string;
}

export interface LogAktivitasSummary {
  total: number;
  kegiatan: number;
  dokumentasi: number;
  pengguna: number;
}

export async function getLogAktivitasList(): Promise<{
  logs: LogAktivitasItem[];
  summary: LogAktivitasSummary;
}> {
  const adminClient = createAdminClient();

  const { data: logsRaw, error } = await adminClient
    .from('log_aktivitas')
    .select('id, user_id, aktivitas, keterangan, created_at')
    .order('created_at', { ascending: false })
    .limit(250);

  if (error || !logsRaw) {
    console.error('[GET_LOG_AKTIVITAS_ERROR]', error?.message);
    return {
      logs: [],
      summary: { total: 0, kegiatan: 0, dokumentasi: 0, pengguna: 0 },
    };
  }

  const userIds = Array.from(
    new Set(
      logsRaw.map((item) => item.user_id).filter((id): id is string => Boolean(id))
    )
  );

  const userMap = new Map<
    string,
    { nama: string; username: string | null; role: string }
  >();

  if (userIds.length > 0) {
    const { data: profiles } = await adminClient
      .from('profiles')
      .select('id, nama, username, role')
      .in('id', userIds);

    for (const p of profiles ?? []) {
      userMap.set(p.id, {
        nama: p.nama,
        username: p.username,
        role: p.role,
      });
    }
  }

  const logs: LogAktivitasItem[] = logsRaw.map((row) => {
    const actor = userMap.get(row.user_id);
    return {
      id: row.id,
      user_id: row.user_id,
      aktivitas: row.aktivitas,
      keterangan: row.keterangan,
      created_at: row.created_at,
      user_nama: actor?.nama ?? 'Pengguna Terhapus',
      user_username: actor?.username ?? null,
      user_role: actor?.role ?? 'staff',
    };
  });

  const summary: LogAktivitasSummary = {
    total: logs.length,
    kegiatan: logs.filter((l) =>
      l.aktivitas.toLowerCase().includes('kegiatan')
    ).length,
    dokumentasi: logs.filter((l) =>
      l.aktivitas.toLowerCase().includes('dokumentasi')
    ).length,
    pengguna: logs.filter(
      (l) =>
        l.aktivitas.toLowerCase().includes('pengguna') ||
        l.aktivitas.toLowerCase().includes('password') ||
        l.aktivitas.toLowerCase().includes('profil')
    ).length,
  };

  return { logs, summary };
}