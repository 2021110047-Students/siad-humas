import { createClient } from '@/lib/supabase/server';

export interface RecentKegiatanItem {
  id: string;
  judul: string;
  kategori: string | null;
  lokasi: string | null;
  tanggal_kegiatan: string;
  jumlah_foto: number;
  jumlah_video: number;
}

export interface RecentLogItem {
  id: string;
  aktivitas: string;
  keterangan: string | null;
  created_at: string;
  admin_nama: string;
}

export interface AdminDashboardData {
  stats: {
    totalKegiatan: number;
    totalFoto: number;
    totalVideo: number;
    totalUserAktif: number;
  };
  recentKegiatan: RecentKegiatanItem[];
  recentLogs: RecentLogItem[];
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const supabase = await createClient();

  const [
    kegiatanCountRes,
    fotoCountRes,
    videoCountRes,
    userAktifCountRes,
    recentKegiatanRes,
    recentLogsRes,
  ] = await Promise.all([
    supabase.from('kegiatan').select('*', { count: 'exact', head: true }),
    supabase
      .from('dokumentasi')
      .select('*', { count: 'exact', head: true })
      .eq('tipe_file', 'foto'),
    supabase
      .from('dokumentasi')
      .select('*', { count: 'exact', head: true })
      .eq('tipe_file', 'video'),
    supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'aktif'),
    supabase
      .from('kegiatan')
      .select('id, nama_kegiatan, lokasi, tanggal, dokumentasi(id, tipe_file)')
      .order('tanggal', { ascending: false })
      .limit(5),
    supabase
      .from('log_aktivitas')
      .select('id, user_id, aktivitas, keterangan, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  const logsRaw = recentLogsRes.data ?? [];
  const userIds = Array.from(
    new Set(logsRaw.map((l) => l.user_id).filter((id): id is string => Boolean(id)))
  );

  const profileMap = new Map<string, string>();
  if (userIds.length > 0) {
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('id, nama')
      .in('id', userIds);

    for (const p of profilesData ?? []) {
      profileMap.set(p.id, p.nama);
    }
  }

  const recentKegiatan: RecentKegiatanItem[] = (
    recentKegiatanRes.data ?? []
  ).map((item) => {
    const docs = Array.isArray(item.dokumentasi) ? item.dokumentasi : [];
    const jumlahFoto = docs.filter((d) => d.tipe_file === 'foto').length;
    const jumlahVideo = docs.filter((d) => d.tipe_file === 'video').length;

    return {
      id: item.id,
      judul: item.nama_kegiatan,
      kategori: 'Umum',
      lokasi: item.lokasi ?? '-',
      tanggal_kegiatan: item.tanggal,
      jumlah_foto: jumlahFoto,
      jumlah_video: jumlahVideo,
    };
  });

  const recentLogs: RecentLogItem[] = logsRaw.map((log) => ({
    id: log.id,
    aktivitas: log.aktivitas,
    keterangan: log.keterangan,
    created_at: log.created_at,
    admin_nama: profileMap.get(log.user_id) ?? 'Admin Humas',
  }));

  return {
    stats: {
      totalKegiatan: kegiatanCountRes.count ?? 0,
      totalFoto: fotoCountRes.count ?? 0,
      totalVideo: videoCountRes.count ?? 0,
      totalUserAktif: userAktifCountRes.count ?? 0,
    },
    recentKegiatan,
    recentLogs,
  };
}