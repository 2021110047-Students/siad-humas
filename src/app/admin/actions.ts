'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  kegiatanSchema,
  type KegiatanInput,
} from '@/lib/validations/kegiatan';

export interface KegiatanActionResult {
  success?: boolean;
  error?: string;
  id?: string;
}

export async function createKegiatanAction(
  values: KegiatanInput
): Promise<KegiatanActionResult> {
  const { user } = await requireAdmin();
  const parsed = kegiatanSchema.safeParse(values);

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Data kegiatan tidak valid.',
    };
  }

  const supabase = await createClient();
  const { judul, kategori, tanggal_kegiatan, lokasi, deskripsi } = parsed.data;

  const { data: inserted, error } = await supabase
    .from('kegiatan')
    .insert({
      judul,
      kategori,
      tanggal_kegiatan,
      lokasi,
      deskripsi: deskripsi || null,
      created_by: user.id,
    })
    .select('id')
    .single();

  if (error || !inserted) {
    console.error('[CREATE_KEGIATAN_ERROR]', error?.message);
    return { error: 'Gagal menyimpan data kegiatan. Silakan coba lagi.' };
  }

  await supabase.from('log_aktivitas').insert({
    admin_id: user.id,
    aktivitas: 'Tambah Kegiatan',
    keterangan: `Menambahkan kegiatan "${judul}"`,
  });

  revalidatePath('/admin');
  revalidatePath('/admin/kegiatan');

  return { success: true, id: inserted.id };
}

export async function updateKegiatanAction(
  id: string,
  values: KegiatanInput
): Promise<KegiatanActionResult> {
  const { user } = await requireAdmin();
  const parsed = kegiatanSchema.safeParse(values);

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Data kegiatan tidak valid.',
    };
  }

  const supabase = await createClient();
  const { judul, kategori, tanggal_kegiatan, lokasi, deskripsi } = parsed.data;

  const { error } = await supabase
    .from('kegiatan')
    .update({
      judul,
      kategori,
      tanggal_kegiatan,
      lokasi,
      deskripsi: deskripsi || null,
    })
    .eq('id', id);

  if (error) {
    console.error('[UPDATE_KEGIATAN_ERROR]', error.message);
    return { error: 'Gagal memperbarui data kegiatan.' };
  }

  await supabase.from('log_aktivitas').insert({
    admin_id: user.id,
    aktivitas: 'Ubah Kegiatan',
    keterangan: `Memperbarui kegiatan "${judul}"`,
  });

  revalidatePath('/admin');
  revalidatePath('/admin/kegiatan');
  revalidatePath(`/admin/kegiatan/${id}`);

  return { success: true, id };
}

export async function deleteKegiatanAction(
  id: string
): Promise<KegiatanActionResult> {
  const { user } = await requireAdmin();
  const supabase = await createClient();

  // Ambil judul kegiatan & daftar file dokumentasi terkait sebelum dihapus
  const { data: kegiatan } = await supabase
    .from('kegiatan')
    .select('judul, dokumentasi(file_path)')
    .eq('id', id)
    .maybeSingle();

  if (!kegiatan) {
    return { error: 'Data kegiatan tidak ditemukan.' };
  }

  const docs = Array.isArray(kegiatan.dokumentasi) ? kegiatan.dokumentasi : [];
  const filePaths = docs
    .map((d) => d.file_path)
    .filter((p): p is string => Boolean(p));

  // Bersihkan file di Supabase Storage jika kegiatan memiliki dokumentasi
  if (filePaths.length > 0) {
    const adminSupabase = createAdminClient();
    await adminSupabase.storage.from('dokumentasi').remove(filePaths);
  }

  const { error } = await supabase.from('kegiatan').delete().eq('id', id);

  if (error) {
    console.error('[DELETE_KEGIATAN_ERROR]', error.message);
    return { error: 'Gagal menghapus kegiatan.' };
  }

  await supabase.from('log_aktivitas').insert({
    admin_id: user.id,
    aktivitas: 'Hapus Kegiatan',
    keterangan: `Menghapus kegiatan "${kegiatan.judul}"`,
  });

  revalidatePath('/admin');
  revalidatePath('/admin/kegiatan');

  return { success: true };
}