import { z } from 'zod';

export const KATEGORI_KEGIATAN = [
  'Rapat & Koordinasi',
  'Kunjungan Kerja',
  'Konferensi Pers',
  'Seremonial & Acara',
  'Publikasi & Liputan',
  'Lainnya',
] as const;

export const kegiatanSchema = z.object({
  judul: z
    .string()
    .trim()
    .min(3, 'Judul kegiatan minimal 3 karakter.')
    .max(200, 'Judul kegiatan maksimal 200 karakter.'),
  kategori: z
    .string()
    .trim()
    .min(1, 'Kategori kegiatan wajib dipilih.'),
  tanggal_kegiatan: z
    .string()
    .trim()
    .min(1, 'Tanggal kegiatan wajib diisi.'),
  lokasi: z
    .string()
    .trim()
    .min(2, 'Lokasi kegiatan minimal 2 karakter.')
    .max(150, 'Lokasi kegiatan maksimal 150 karakter.'),
  deskripsi: z
    .string()
    .trim()
    .max(2000, 'Deskripsi maksimal 2000 karakter.')
    .optional()
    .or(z.literal('')),
});

export type KegiatanInput = z.infer<typeof kegiatanSchema>;