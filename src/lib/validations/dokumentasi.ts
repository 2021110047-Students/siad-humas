export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB

export type MediaTipe = 'foto' | 'video';

export function detectMediaTipe(mimeType: string): MediaTipe | null {
  if ((ALLOWED_IMAGE_TYPES as readonly string[]).includes(mimeType)) {
    return 'foto';
  }
  if ((ALLOWED_VIDEO_TYPES as readonly string[]).includes(mimeType)) {
    return 'video';
  }
  return null;
}

export function validateMediaMetadata(
  mimeType: string,
  sizeBytes: number
): { valid: true; tipe: MediaTipe } | { valid: false; error: string } {
  const tipe = detectMediaTipe(mimeType);

  if (!tipe) {
    return {
      valid: false,
      error:
        'Format file tidak didukung. Gunakan JPG, PNG, WEBP untuk foto atau MP4, WEBM, MOV untuk video.',
    };
  }

  if (sizeBytes <= 0) {
    return {
      valid: false,
      error: 'Ukuran file tidak valid atau kosong.',
    };
  }

  if (tipe === 'foto' && sizeBytes > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Ukuran foto maksimal 10 MB per file.',
    };
  }

  if (tipe === 'video' && sizeBytes > MAX_VIDEO_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Ukuran video maksimal 100 MB per file.',
    };
  }

  return { valid: true, tipe };
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}