export type UserRole = 'admin' | 'user';
export type AccountStatus = 'aktif' | 'nonaktif';
export type MediaType = 'foto' | 'video';

export interface Profile {
  id: string;
  nama: string;
  username: string | null;
  role: UserRole;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface Kegiatan {
  id: string;
  nama_kegiatan: string;
  tanggal: string;
  lokasi: string;
  deskripsi: string | null;
  cover: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Dokumentasi {
  id: string;
  kegiatan_id: string;
  nama_file: string;
  path_file: string;
  tipe_file: MediaType;
  ukuran_file: number;
  caption: string | null;
  created_at: string;
}

export interface Pengaturan {
  id: string;
  nama_instansi: string;
  logo: string | null;
  website: string | null;
  instagram: string | null;
  facebook: string | null;
  youtube: string | null;
}

export interface LogAktivitas {
  id: string;
  user_id: string;
  aktivitas: string;
  keterangan: string | null;
  created_at: string;
}

export interface KegiatanWithDokumentasi extends Kegiatan {
  dokumentasi: Dokumentasi[];
  profiles?: Pick<Profile, 'nama'> | null;
}

export interface LogAktivitasWithUser extends LogAktivitas {
  profiles?: Pick<Profile, 'nama' | 'role'> | null;
}

export interface DashboardStats {
  totalKegiatan: number;
  totalFoto: number;
  totalVideo: number;
  totalPengguna: number;
}
