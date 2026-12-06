'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  validateMediaMetadata,
  type MediaTipe,
} from '@/lib/validations/dokumentasi';

export interface PrepareUploadResult {
  error?: string;
  token?: string;
  filePath?: string;
  tipe?: MediaTipe;
}

export interface DokumentasiActionResult {
  success?: boolean;
  error?: string;
}

function sanitizeFileName(rawName: string): string {
  const clean = rawName
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9._-]/g, '');
  return clean || `file-${Date.now()}`;
}

export async function prepareUploadDokumentasiAction(params: {
  kegiatanId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
}): Promise<PrepareUploadResult> {
  await requireAdmin();

  if (!params.kegiatanId) {
    return { error: 'Pilih agenda kegiatan terlebih dahulu.' };
  }

  const validation = validateMediaMetadata(params.fileType, params.fileSize);
  if (!validation.valid) {
    return { error: validation.error };
  }

  const safeName = sanitizeFileName(params.fileName);
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const filePath = `${params.kegiatanId}/${uniqueSuffix}-${safeName}`;

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase.storage
    .from('dokumentasi')
    .createSignedUploadUrl(filePath);

  if (error || !data) {
    console.error('[PREPARE_UPLOAD_ERROR]', error?.message);
    return {
      error: 'Gagal menyiapkan jalur unggah ke Storage. Periksa koneksi server.',
    };
  }

  return {
    token: data.token,
    filePath: data.path,
    tipe: validation.tipe,
  };
}

export async function confirmUploadDokumentasiAction(params: {
  kegiatanId: string;
  namaFile: string;
  filePath: string;
  tipe: MediaTipe;
  ukuranFile: number;
}): Promise<DokumentasiActionResult> {
  const { profile } = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.from('dokumentasi').insert({
    kegiatan_id: params.kegiatanId,
    nama_file: params.namaFile,
    path_file: params.filePath,
    tipe_file: params.tipe,
    ukuran_file: params.ukuranFile,
  });

  if (error) {
    console.error('[CONFIRM_UPLOAD_DB_ERROR]', error.message);
    const adminSupabase = createAdminClient();
    await adminSupabase.storage.from('dokumentasi').remove([params.filePath]);
    return { error: 'File terunggah, tetapi gagal mencatat metadata arsip.' };
  }

  await supabase.from('log_aktivitas').insert({
    user_id: profile.id,
    aktivitas: 'Unggah Dokumentasi',
    keterangan: `Mengunggah ${params.tipe} "${params.namaFile}"`,
  });

  revalidatePath('/admin');
  revalidatePath('/admin/kegiatan');
  revalidatePath(`/admin/kegiatan/${params.kegiatanId}`);
  revalidatePath('/admin/dokumentasi');

  return { success: true };
}

export async function deleteDokumentasiAction(
  id: string
): Promise<DokumentasiActionResult> {
  const { profile } = await requireAdmin();
  const supabase = await createClient();

  const { data: doc } = await supabase
    .from('dokumentasi')
    .select('id, nama_file, path_file, tipe_file, kegiatan_id')
    .eq('id', id)
    .maybeSingle();

  if (!doc) {
    return { error: 'File dokumentasi tidak ditemukan.' };
  }

  const adminSupabase = createAdminClient();
  if (doc.path_file) {
    await adminSupabase.storage.from('dokumentasi').remove([doc.path_file]);
  }

  const { error } = await supabase.from('dokumentasi').delete().eq('id', id);

  if (error) {
    console.error('[DELETE_DOKUMENTASI_ERROR]', error.message);
    return { error: 'Gagal menghapus data dokumentasi.' };
  }

  await supabase.from('log_aktivitas').insert({
    user_id: profile.id,
    aktivitas: 'Hapus Dokumentasi',
    keterangan: `Menghapus ${doc.tipe_file} "${doc.nama_file}"`,
  });

  revalidatePath('/admin');
  revalidatePath('/admin/kegiatan');
  revalidatePath(`/admin/kegiatan/${doc.kegiatan_id}`);
  revalidatePath('/admin/dokumentasi');

  return { success: true };
}