import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  ArrowLeft,
  Calendar,
  Camera,
  ChevronRight,
  FileImage,
  FileVideo,
  MapPin,
  Pencil,
  Upload,
  UserCheck,
  Video,
} from 'lucide-react';
import { getKegiatanById } from '@/services/kegiatan.service';
import { DeleteKegiatanButton } from '@/components/admin/kegiatan/DeleteKegiatanButton';

export const metadata: Metadata = {
  title: 'Detail Kegiatan — SIAD Humas',
};

interface DetailKegiatanPageProps {
  params: Promise<{ id: string }>;
}

export default async function DetailKegiatanPage({
  params,
}: DetailKegiatanPageProps) {
  const { id } = await params;
  const kegiatan = await getKegiatanById(id);

  if (!kegiatan) {
    notFound();
  }

  const formatTanggal = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'dd MMMM yyyy', { locale: localeId });
    } catch {
      return dateStr;
    }
  };

  const formatUkuran = (bytes: number | null) => {
    if (!bytes) return '-';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link href="/admin/kegiatan" className="hover:text-blue-700">
          Manajemen Kegiatan
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-slate-800">{kegiatan.judul}</span>
      </nav>

      {/* Kartu Detail Utama */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 lg:flex-row lg:items-start">
          <div className="space-y-2">
            <span className="inline-flex rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {kegiatan.kategori}
            </span>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {kegiatan.judul}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/kegiatan"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali</span>
            </Link>
            <Link
              href={`/admin/kegiatan/${kegiatan.id}/edit`}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-amber-600"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit</span>
            </Link>
            <DeleteKegiatanButton
              kegiatanId={kegiatan.id}
              judul={kegiatan.judul}
              redirectAfterDelete
              variant="button"
            />
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
            <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
            <div>
              <p className="text-xs font-medium text-slate-500">
                Tanggal Pelaksanaan
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {formatTanggal(kegiatan.tanggal_kegiatan)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
            <div>
              <p className="text-xs font-medium text-slate-500">Lokasi</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {kegiatan.lokasi}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
            <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
            <div>
              <p className="text-xs font-medium text-slate-500">Dicatat Oleh</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {kegiatan.dibuat_oleh}
              </p>
            </div>
          </div>
        </div>

        {/* Deskripsi */}
        <div className="mt-6">
          <h2 className="text-sm font-bold text-slate-900">
            Deskripsi Kegiatan
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {kegiatan.deskripsi || 'Tidak ada deskripsi tambahan.'}
          </p>
        </div>
      </div>

      {/* Ringkasan Dokumentasi Terhubung */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Arsip Dokumentasi Terkait
            </h2>
            <p className="text-xs text-slate-500">
              Total {kegiatan.jumlah_foto} foto dan {kegiatan.jumlah_video}{' '}
              video terhubung dengan kegiatan ini.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">
              <Camera className="h-4 w-4" />
              {kegiatan.jumlah_foto} Foto
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 font-semibold text-amber-700">
              <Video className="h-4 w-4" />
              {kegiatan.jumlah_video} Video
            </span>
            <Link
              href={{
                pathname: '/admin/dokumentasi',
                query: { kegiatan: kegiatan.id, upload: '1' },
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 font-semibold text-white hover:bg-blue-800"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Unggah Media</span>
            </Link>
          </div>
        </div>

        {kegiatan.dokumentasi.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              Belum ada file dokumentasi pada kegiatan ini
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Pengunggahan foto dan video untuk kegiatan ini akan tersedia pada
              menu Arsip Dokumentasi (Fase 7).
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {kegiatan.dokumentasi.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {doc.tipe === 'foto' ? (
                    <FileImage className="h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <FileVideo className="h-5 w-5 shrink-0 text-amber-600" />
                  )}
                  <span className="truncate font-medium text-slate-800">
                    {doc.nama_file}
                  </span>
                </div>
                <span className="shrink-0 text-xs text-slate-500">
                  {formatUkuran(doc.ukuran_file)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}