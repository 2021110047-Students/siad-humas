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
      .eq('tipe', 'foto'),
    supabase
      .from('dokumentasi')
      .select('*', { count: 'exact', head: true })
      .eq('tipe', 'video'),
    supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'aktif'),
    supabase
      .from('kegiatan')
      .select(
        'id, judul, kategori, lokasi, tanggal_kegiatan, dokumentasi(id, tipe)'
      )
      .order('tanggal_kegiatan', { ascending: false })
      .limit(5),
    supabase
      .from('log_aktivitas')
      .select('id, aktivitas, keterangan, created_at, profiles(nama)')
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  const recentKegiatan: RecentKegiatanItem[] = (
    recentKegiatanRes.data ?? []
  ).map((item) => {
    const docs = Array.isArray(item.dokumentasi) ? item.dokumentasi : [];
    const jumlahFoto = docs.filter((d) => d.tipe === 'foto').length;
    const jumlahVideo = docs.filter((d) => d.tipe === 'video').length;

    return {
      id: item.id,
      judul: item.judul,
      kategori: item.kategori ?? 'Umum',
      lokasi: item.lokasi ?? '-',
      tanggal_kegiatan: item.tanggal_kegiatan,
      jumlah_foto: jumlahFoto,
      jumlah_video: jumlahVideo,
    };
  });

  const recentLogs: RecentLogItem[] = (recentLogsRes.data ?? []).map((log) => {
    const profileRel = Array.isArray(log.profiles)
      ? log.profiles[0]
      : log.profiles;

    return {
      id: log.id,
      aktivitas: log.aktivitas,
      keterangan: log.keterangan,
      created_at: log.created_at,
      admin_nama: profileRel?.nama ?? 'Admin Humas',
    };
  });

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