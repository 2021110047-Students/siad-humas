import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface DokumentasiItem {
  id: string;
  kegiatan_id: string;
  nama_file: string;
  file_path: string;
  tipe: 'foto' | 'video';
  ukuran_file: number | null;
  created_at: string;
  signed_url: string | null;
  kegiatan_judul: string;
  kegiatan_kategori: string;
  kegiatan_tanggal: string;
}

export interface KegiatanOption {
  id: string;
  judul: string;
  tanggal_kegiatan: string;
}

export interface DokumentasiFilterParams {
  search?: string;
  tipe?: string;
  kegiatanId?: string;
}

export async function getKegiatanOptions(): Promise<KegiatanOption[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('kegiatan')
    .select('id, nama_kegiatan, tanggal')
    .order('tanggal', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((item) => ({
    id: item.id,
    judul: item.nama_kegiatan,
    tanggal_kegiatan: item.tanggal,
  }));
}

export async function getAllDokumentasi(
  filters?: DokumentasiFilterParams
): Promise<DokumentasiItem[]> {
  const supabase = await createClient();

  let query = supabase
    .from('dokumentasi')
    .select(
      'id, kegiatan_id, nama_file, path_file, tipe_file, ukuran_file, created_at, kegiatan(id, nama_kegiatan, tanggal)'
    )
    .order('created_at', { ascending: false });

  if (filters?.search && filters.search.trim() !== '') {
    query = query.ilike('nama_file', `%${filters.search.trim()}%`);
  }

  if (filters?.tipe === 'foto' || filters?.tipe === 'video') {
    query = query.eq('tipe_file', filters.tipe);
  }

  if (filters?.kegiatanId && filters.kegiatanId !== 'semua') {
    query = query.eq('kegiatan_id', filters.kegiatanId);
  }

  const { data, error } = await query;

  if (error || !data || data.length === 0) {
    if (error) console.error('[GET_ALL_DOKUMENTASI_ERROR]', error.message);
    return [];
  }

  const filePaths = data
    .map((item) => item.path_file)
    .filter((p): p is string => Boolean(p));

  const signedUrlMap = new Map<string, string>();
  if (filePaths.length > 0) {
    const adminSupabase = createAdminClient();
    const { data: signedList } = await adminSupabase.storage
      .from('dokumentasi')
      .createSignedUrls(filePaths, 3600);

    if (signedList) {
      for (const entry of signedList) {
        if (entry.path && entry.signedUrl) {
          signedUrlMap.set(entry.path, entry.signedUrl);
        }
      }
    }
  }

  return data.map((item) => {
    const kegiatanRel = Array.isArray(item.kegiatan)
      ? item.kegiatan[0]
      : item.kegiatan;

    return {
      id: item.id,
      kegiatan_id: item.kegiatan_id,
      nama_file: item.nama_file,
      file_path: item.path_file,
      tipe: item.tipe_file === 'video' ? 'video' : 'foto',
      ukuran_file: item.ukuran_file,
      created_at: item.created_at,
      signed_url: signedUrlMap.get(item.path_file) ?? null,
      kegiatan_judul: kegiatanRel?.nama_kegiatan ?? 'Kegiatan Tanpa Judul',
      kegiatan_kategori: 'Umum',
      kegiatan_tanggal: kegiatanRel?.tanggal ?? '',
    };
  });
}