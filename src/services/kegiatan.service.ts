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
      'id, nama_kegiatan, deskripsi, kategori, lokasi, tanggal, created_by, created_at, dokumentasi(id, tipe_file)'
    )
    .order('tanggal', { ascending: false })
    .order('created_at', { ascending: false });

  if (filters?.search && filters.search.trim() !== '') {
    const keyword = filters.search
      .trim()
      .replace(/[,()]/g, ' ')
      .replace(/[%_\\]/g, '\\$&');
    query = query.or(
      `nama_kegiatan.ilike.%${keyword}%,lokasi.ilike.%${keyword}%`
    );
  }

  if (filters?.kategori && filters.kategori !== 'semua') {
    if (filters.kategori === 'Umum') {
      query = query.or('kategori.eq.Umum,kategori.is.null');
    } else {
      query = query.eq('kategori', filters.kategori);
    }
  }

  const { data, error } = await query;

  if (error || !data) {
    console.error('[GET_ALL_KEGIATAN_ERROR]', error?.message);
    return [];
  }

  const creatorIds = Array.from(
    new Set(
      data.map((item) => item.created_by).filter((id): id is string => Boolean(id))
    )
  );

  const creatorMap = new Map<string, string>();
  if (creatorIds.length > 0) {
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('id, nama')
      .in('id', creatorIds);

    for (const p of profilesData ?? []) {
      creatorMap.set(p.id, p.nama);
    }
  }

  return data.map((item) => {
    const docs = Array.isArray(item.dokumentasi) ? item.dokumentasi : [];

    return {
      id: item.id,
      judul: item.nama_kegiatan,
      deskripsi: item.deskripsi,
      kategori: item.kategori || 'Umum',
      lokasi: item.lokasi ?? '-',
      tanggal_kegiatan: item.tanggal,
      created_at: item.created_at,
      jumlah_foto: docs.filter((d) => d.tipe_file === 'foto').length,
      jumlah_video: docs.filter((d) => d.tipe_file === 'video').length,
      dibuat_oleh: creatorMap.get(item.created_by) ?? 'Admin Humas',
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
      'id, nama_kegiatan, deskripsi, kategori, lokasi, tanggal, created_by, created_at, dokumentasi(id, nama_file, path_file, tipe_file, ukuran_file, created_at)'
    )
    .eq('id', id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  let creatorName = 'Admin Humas';
  if (data.created_by) {
    const { data: creatorProfile } = await supabase
      .from('profiles')
      .select('nama')
      .eq('id', data.created_by)
      .maybeSingle();

    if (creatorProfile?.nama) {
      creatorName = creatorProfile.nama;
    }
  }

  const docsRaw = Array.isArray(data.dokumentasi) ? data.dokumentasi : [];
  const docs: DokumentasiSingkat[] = docsRaw.map((d) => ({
    id: d.id,
    nama_file: d.nama_file,
    file_path: d.path_file,
    tipe: d.tipe_file === 'video' ? 'video' : 'foto',
    ukuran_file: d.ukuran_file,
    created_at: d.created_at,
  }));

  return {
    id: data.id,
    judul: data.nama_kegiatan,
    deskripsi: data.deskripsi,
    kategori: data.kategori || 'Umum',
    lokasi: data.lokasi ?? '-',
    tanggal_kegiatan: data.tanggal,
    created_at: data.created_at,
    jumlah_foto: docs.filter((d) => d.tipe === 'foto').length,
    jumlah_video: docs.filter((d) => d.tipe === 'video').length,
    dibuat_oleh: creatorName,
    dokumentasi: docs,
  };
}