-- ============================================================================
-- MIGRATION 001: INISIALISASI DATABASE & STORAGE SIAD HUMAS
-- ============================================================================

-- 1. AKTIFKAN EXTENSION UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABEL PROFILES (Relasi 1:1 dengan auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama VARCHAR(255) NOT NULL,
  username VARCHAR(100) UNIQUE,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  status VARCHAR(20) NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif', 'nonaktif')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TABEL KEGIATAN
CREATE TABLE IF NOT EXISTS public.kegiatan (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_kegiatan VARCHAR(255) NOT NULL,
  tanggal DATE NOT NULL,
  lokasi VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  cover VARCHAR(500),
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TABEL DOKUMENTASI
CREATE TABLE IF NOT EXISTS public.dokumentasi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kegiatan_id UUID NOT NULL REFERENCES public.kegiatan(id) ON DELETE CASCADE,
  nama_file VARCHAR(255) NOT NULL,
  path_file VARCHAR(500) NOT NULL,
  tipe_file VARCHAR(20) NOT NULL CHECK (tipe_file IN ('foto', 'video')),
  ukuran_file BIGINT NOT NULL CHECK (ukuran_file >= 0),
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TABEL PENGATURAN INSTANSI
CREATE TABLE IF NOT EXISTS public.pengaturan (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_instansi VARCHAR(255) NOT NULL DEFAULT 'Instansi Pemerintah',
  logo VARCHAR(500),
  website VARCHAR(500),
  instagram VARCHAR(500),
  facebook VARCHAR(500),
  youtube VARCHAR(500)
);

-- Isi 1 baris data awal pengaturan jika tabel masih kosong
INSERT INTO public.pengaturan (nama_instansi)
SELECT 'Sistem Informasi Arsip Digital Humas'
WHERE NOT EXISTS (SELECT 1 FROM public.pengaturan);

-- 6. TABEL LOG AKTIVITAS
CREATE TABLE IF NOT EXISTS public.log_aktivitas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  aktivitas VARCHAR(100) NOT NULL,
  keterangan TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. INDEX UNTUK OPTIMASI PENCARIAN & FILTER
CREATE INDEX IF NOT EXISTS idx_kegiatan_tanggal ON public.kegiatan(tanggal DESC);
CREATE INDEX IF NOT EXISTS idx_kegiatan_nama ON public.kegiatan(nama_kegiatan);
CREATE INDEX IF NOT EXISTS idx_dokumentasi_kegiatan_id ON public.dokumentasi(kegiatan_id);
CREATE INDEX IF NOT EXISTS idx_dokumentasi_tipe_file ON public.dokumentasi(tipe_file);
CREATE INDEX IF NOT EXISTS idx_log_aktivitas_created_at ON public.log_aktivitas(created_at DESC);

-- 8. TRIGGER OTOMATIS PEMBARUAN KOLOM updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_profiles_updated_at ON public.profiles;
CREATE TRIGGER trigger_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_kegiatan_updated_at ON public.kegiatan;
CREATE TRIGGER trigger_kegiatan_updated_at
  BEFORE UPDATE ON public.kegiatan
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 9. FUNGSI HELPER KEAMANAN (Mencegah Infinite Recursion pada Policy RLS)
CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND status = 'aktif'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND status = 'aktif'
  );
$$;

-- Trigger proteksi agar user biasa tidak bisa mengubah role atau status akun sendiri
CREATE OR REPLACE FUNCTION public.prevent_role_status_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.status IS DISTINCT FROM OLD.status) THEN
    IF NOT public.is_admin() AND auth.role() <> 'service_role' THEN
      RAISE EXCEPTION 'Anda tidak memiliki izin untuk mengubah role atau status akun.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_protect_profile_role_status ON public.profiles;
CREATE TRIGGER trigger_protect_profile_role_status
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_role_status_escalation();

-- 10. AKTIFKAN ROW LEVEL SECURITY (RLS) PADA SELURUH TABEL
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kegiatan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dokumentasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengaturan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.log_aktivitas ENABLE ROW LEVEL SECURITY;

-- Policy tabel profiles
CREATE POLICY "User aktif dapat melihat profil"
  ON public.profiles FOR SELECT
  USING (public.is_active_user());

CREATE POLICY "Admin dapat menambah profil"
  ON public.profiles FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin atau pemilik akun aktif dapat mengubah profil"
  ON public.profiles FOR UPDATE
  USING (public.is_admin() OR (auth.uid() = id AND public.is_active_user()))
  WITH CHECK (public.is_admin() OR (auth.uid() = id AND public.is_active_user()));

CREATE POLICY "Admin dapat menghapus profil"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- Policy tabel kegiatan
CREATE POLICY "User aktif dapat melihat kegiatan"
  ON public.kegiatan FOR SELECT
  USING (public.is_active_user());

CREATE POLICY "Admin dapat menambah kegiatan"
  ON public.kegiatan FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin dapat mengubah kegiatan"
  ON public.kegiatan FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin dapat menghapus kegiatan"
  ON public.kegiatan FOR DELETE
  USING (public.is_admin());

-- Policy tabel dokumentasi
CREATE POLICY "User aktif dapat melihat dokumentasi"
  ON public.dokumentasi FOR SELECT
  USING (public.is_active_user());

CREATE POLICY "Admin dapat menambah dokumentasi"
  ON public.dokumentasi FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin dapat mengubah dokumentasi"
  ON public.dokumentasi FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin dapat menghapus dokumentasi"
  ON public.dokumentasi FOR DELETE
  USING (public.is_admin());

-- Policy tabel pengaturan
CREATE POLICY "Siapa saja dapat melihat informasi instansi"
  ON public.pengaturan FOR SELECT
  USING (true);

CREATE POLICY "Admin dapat menambah pengaturan"
  ON public.pengaturan FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin dapat mengubah pengaturan"
  ON public.pengaturan FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policy tabel log_aktivitas
CREATE POLICY "Admin dapat melihat log aktivitas"
  ON public.log_aktivitas FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admin dapat mencatat log aktivitas"
  ON public.log_aktivitas FOR INSERT
  WITH CHECK (public.is_admin());

-- 11. PRIVATE STORAGE BUCKET 'dokumentasi' & KEBIJAKAN AKSES FILE
INSERT INTO storage.buckets (id, name, public)
VALUES ('dokumentasi', 'dokumentasi', false)
ON CONFLICT (id) DO UPDATE SET public = false;

CREATE POLICY "User aktif dapat mengakses file dokumentasi"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'dokumentasi' AND public.is_active_user());

CREATE POLICY "Admin dapat mengunggah file dokumentasi"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'dokumentasi' AND public.is_admin());

CREATE POLICY "Admin dapat memperbarui file dokumentasi"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'dokumentasi' AND public.is_admin());

CREATE POLICY "Admin dapat menghapus file dokumentasi"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'dokumentasi' AND public.is_admin());