import { createClient } from '@/lib/supabase/server';

export interface KegiatanListItem {
  id: string;
  judul: string;
  deskripsi: string | null;
  kategori: string;
  lokasi: string;
  tanggal_kegiatan: string;
  created_at: string;
  jumlah_foto: number;
  jumlah_video: number;
  dibuat_oleh: string;
}

export interface DokumentasiSingkat {
  id: string;
  nama_file: string;
  file_path: string;
  tipe: 'foto' | 'video';
  ukuran_file: number | null;
  created_at: string;
}

export interface KegiatanDetail extends KegiatanListItem {
  dokumentasi: DokumentasiSingkat[];
}

export interface KegiatanFilterParams {
  search?: string;
  kategori?: string;
}

export async function getAllKegiatan(
  filters?: KegiatanFilterParams
): Promise<KegiatanListItem[]> {
  const supabase = await createClient();

  let query = supabase
    .from('kegiatan')
    .select(
      'id, judul, deskripsi, kategori, lokasi, tanggal_kegiatan, created_at, dokumentasi(id, tipe), profiles(nama)'
    )
    .order('tanggal_kegiatan', { ascending: false })
    .order('created_at', { ascending: false });

  if (filters?.search && filters.search.trim() !== '') {
    const keyword = filters.search.trim();
    query = query.or(`judul.ilike.%${keyword}%,lokasi.ilike.%${keyword}%`);
  }

  if (filters?.kategori && filters.kategori !== 'semua') {
    query = query.eq('kategori', filters.kategori);
  }

  const { data, error } = await query;

  if (error || !data) {
    console.error('[GET_ALL_KEGIATAN_ERROR]', error?.message);
    return [];
  }

  return data.map((item) => {
    const docs = Array.isArray(item.dokumentasi) ? item.dokumentasi : [];
    const profileRel = Array.isArray(item.profiles)
      ? item.profiles[0]
      : item.profiles;

    return {
      id: item.id,
      judul: item.judul,
      deskripsi: item.deskripsi,
      kategori: item.kategori ?? 'Umum',
      lokasi: item.lokasi ?? '-',
      tanggal_kegiatan: item.tanggal_kegiatan,
      created_at: item.created_at,
      jumlah_foto: docs.filter((d) => d.tipe === 'foto').length,
      jumlah_video: docs.filter((d) => d.tipe === 'video').length,
      dibuat_oleh: profileRel?.nama ?? 'Admin Humas',
    };
  });
}

export async function getKegiatanById(
  id: string
): Promise<KegiatanDetail | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('kegiatan')
    .select(
      'id, judul, deskripsi, kategori, lokasi, tanggal_kegiatan, created_at, dokumentasi(id, nama_file, file_path, tipe, ukuran_file, created_at), profiles(nama)'
    )
    .eq('id', id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const docs = Array.isArray(data.dokumentasi)
    ? (data.dokumentasi as DokumentasiSingkat[])
    : [];
  const profileRel = Array.isArray(data.profiles)
    ? data.profiles[0]
    : data.profiles;

  return {
    id: data.id,
    judul: data.judul,
    deskripsi: data.deskripsi,
    kategori: data.kategori ?? 'Umum',
    lokasi: data.lokasi ?? '-',
    tanggal_kegiatan: data.tanggal_kegiatan,
    created_at: data.created_at,
    jumlah_foto: docs.filter((d) => d.tipe === 'foto').length,
    jumlah_video: docs.filter((d) => d.tipe === 'video').length,
    dibuat_oleh: profileRel?.nama ?? 'Admin Humas',
    dokumentasi: docs,
  };
}