import { format, parseISO, isValid } from 'date-fns';
import { id } from 'date-fns/locale';

/**
 * Mengubah string tanggal ISO (YYYY-MM-DD atau timestamp) menjadi format tanggal Indonesia.
 * Contoh: "2026-12-06" -> "06 Desember 2026"
 */
export function formatTanggalIndonesia(
  dateString: string | null | undefined,
  pattern = 'dd MMMM yyyy'
): string {
  if (!dateString) return '-';
  const parsedDate = parseISO(dateString);
  if (!isValid(parsedDate)) return dateString;
  return format(parsedDate, pattern, { locale: id });
}

/**
 * Mengubah ukuran file dalam byte menjadi format yang mudah dibaca (KB, MB, GB).
 */
export function formatUkuranFile(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, index);
  return `${value.toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

/**
 * Membersihkan nama file agar aman disimpan di Supabase Storage tanpa karakter bermasalah.
 */
export function sanitizeFileName(fileName: string): string {
  const lastDotIndex = fileName.lastIndexOf('.');
  const nameWithoutExt =
    lastDotIndex !== -1 ? fileName.slice(0, lastDotIndex) : fileName;
  const extension =
    lastDotIndex !== -1 ? fileName.slice(lastDotIndex).toLowerCase() : '';

  const cleanName = nameWithoutExt
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return `${cleanName || 'file'}${extension}`;
}