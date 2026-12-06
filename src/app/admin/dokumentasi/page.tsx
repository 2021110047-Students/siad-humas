import type { Metadata } from 'next';
import Link from 'next/link';
import {
  CalendarDays,
  Filter,
  Images,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  getAllDokumentasi,
  getKegiatanOptions,
} from '@/services/dokumentasi.service';
import { UploadDokumentasiModal } from '@/components/admin/dokumentasi/UploadDokumentasiModal';
import { DokumentasiGallery } from '@/components/admin/dokumentasi/DokumentasiGallery';

export const metadata: Metadata = {
  title: 'Arsip Dokumentasi — SIAD Humas',
};

interface ArsipDokumentasiPageProps {
  searchParams: Promise<{
    q?: string;
    tipe?: string;
    kegiatan?: string;
    upload?: string;
  }>;
}

export default async function ArsipDokumentasiPage({
  searchParams,
}: ArsipDokumentasiPageProps) {
  const resolved = await searchParams;
  const searchQuery = resolved.q ?? '';
  const selectedTipe = resolved.tipe ?? 'semua';
  const selectedKegiatan = resolved.kegiatan ?? 'semua';
  const autoOpenUpload = resolved.upload === '1';

  const [daftarDokumentasi, kegiatanOptions] = await Promise.all([
    getAllDokumentasi({
      search: searchQuery,
      tipe: selectedTipe,
      kegiatanId: selectedKegiatan,
    }),
    getKegiatanOptions(),
  ]);

  const isFiltered =
    searchQuery.trim() !== '' ||
    selectedTipe !== 'semua' ||
    selectedKegiatan !== 'semua';

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Arsip Dokumentasi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola koleksi foto dan video resmi kegiatan kehumasan instansi.
          </p>
        </div>

        <UploadDokumentasiModal
          kegiatanOptions={kegiatanOptions}
          defaultKegiatanId={
            selectedKegiatan !== 'semua' ? selectedKegiatan : undefined
          }
          autoOpen={autoOpenUpload}
        />
      </div>

      {/* Bilah Pencarian & Filter */}
      {/* Bilah Pencarian & Filter */}
      <form
        method="GET"
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs lg:grid-cols-12"
      >
        <div className="relative lg:col-span-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            name="q"
            defaultValue={searchQuery}
            placeholder="Cari nama file foto atau video..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          />
        </div>

        <div className="relative lg:col-span-3">
          <CalendarDays className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            name="kegiatan"
            defaultValue={selectedKegiatan}
            aria-label="Filter kegiatan"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm text-slate-700 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          >
            <option value="semua">Semua Kegiatan</option>
            {kegiatanOptions.map((keg) => (
              <option key={keg.id} value={keg.id}>
                {keg.judul}
              </option>
            ))}
          </select>
        </div>

        <div className="relative lg:col-span-3">
          <Filter className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            name="tipe"
            defaultValue={selectedTipe}
            aria-label="Filter tipe media"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm text-slate-700 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          >
            <option value="semua">Semua Tipe</option>
            <option value="foto">Foto Saja</option>
            <option value="video">Video Saja</option>
          </select>
        </div>

        <div className="flex items-center gap-2 lg:col-span-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
          >
            Filter
          </button>

          {isFiltered && (
            <Link
              href="/admin/dokumentasi"
              title="Reset filter"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
            </Link>
          )}
        </div>
      </form>

      {/* Galeri Arsip Dokumentasi */}
      {daftarDokumentasi.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-2xs">
          <Images className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-slate-900">
            {isFiltered
              ? 'Tidak ada dokumentasi yang sesuai filter'
              : 'Belum ada arsip foto atau video'}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            {isFiltered
              ? 'Coba ubah kata kunci pencarian, pilihan kegiatan, atau filter jenis media.'
              : 'Klik tombol "Unggah Dokumentasi" di pojok kanan atas untuk mulai menambahkan foto dan video kegiatan.'}
          </p>
        </div>
      ) : (
        <DokumentasiGallery items={daftarDokumentasi} />
      )}
    </div>
  );
}