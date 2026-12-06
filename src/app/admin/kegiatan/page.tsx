import type { Metadata } from 'next';
import Link from 'next/link';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  CalendarDays,
  Camera,
  Eye,
  Filter,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Video,
} from 'lucide-react';
import { KATEGORI_KEGIATAN } from '@/lib/validations/kegiatan';
import { getAllKegiatan } from '@/services/kegiatan.service';
import { DeleteKegiatanButton } from '@/components/admin/kegiatan/DeleteKegiatanButton';

export const metadata: Metadata = {
  title: 'Manajemen Kegiatan — SIAD Humas',
};

interface ManajemenKegiatanPageProps {
  searchParams: Promise<{ q?: string; kategori?: string }>;
}

export default async function ManajemenKegiatanPage({
  searchParams,
}: ManajemenKegiatanPageProps) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.q ?? '';
  const selectedKategori = resolvedParams.kategori ?? 'semua';

  const daftarKegiatan = await getAllKegiatan({
    search: searchQuery,
    kategori: selectedKategori,
  });

  const isFiltered =
    searchQuery.trim() !== '' || selectedKategori !== 'semua';

  const formatTanggal = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'dd MMM yyyy', { locale: localeId });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Manajemen Kegiatan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola daftar agenda kegiatan humas sebagai wadah pengelompokan
            arsip foto dan video.
          </p>
        </div>

        <Link
          href="/admin/kegiatan/tambah"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Kegiatan</span>
        </Link>
      </div>

      {/* Bilah Pencarian & Filter */}
      <form
        method="GET"
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            name="q"
            defaultValue={searchQuery}
            placeholder="Cari judul atau lokasi kegiatan..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Filter className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              name="kategori"
              defaultValue={selectedKategori}
              aria-label="Filter kategori kegiatan"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm text-slate-700 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
            >
              <option value="semua">Semua Kategori</option>
              {KATEGORI_KEGIATAN.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
          >
            Terapkan
          </button>

          {isFiltered && (
            <Link
              href="/admin/kegiatan"
              title="Reset filter"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden md:inline">Reset</span>
            </Link>
          )}
        </div>
      </form>

      {/* Tabel Daftar Kegiatan */}
      {daftarKegiatan.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-2xs">
          <CalendarDays className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-slate-900">
            {isFiltered
              ? 'Tidak ada kegiatan yang sesuai filter'
              : 'Belum ada agenda kegiatan'}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            {isFiltered
              ? 'Coba ubah kata kunci pencarian atau pilih kategori lainnya.'
              : 'Tambahkan kegiatan humas pertama Anda agar dapat mulai mengunggah arsip foto dan video.'}
          </p>
          {!isFiltered && (
            <Link
              href="/admin/kegiatan/tambah"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-800"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Kegiatan Baru</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-5 py-3.5">Kegiatan</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Tanggal</th>
                  <th className="px-4 py-3.5">Media Arsip</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftarKegiatan.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="max-w-md px-5 py-4">
                      <Link
                        href={`/admin/kegiatan/${item.id}`}
                        className="font-semibold text-slate-900 hover:text-blue-700"
                      >
                        {item.judul}
                      </Link>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">{item.lokasi}</span>
                      </p>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {item.kategori}
                      </span>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                      {formatTanggal(item.tanggal_kegiatan)}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                          <Camera className="h-3.5 w-3.5" />
                          {item.jumlah_foto}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
                          <Video className="h-3.5 w-3.5" />
                          {item.jumlah_video}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Link
                          href={`/admin/kegiatan/${item.id}`}
                          title="Lihat Detail"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/admin/kegiatan/${item.id}/edit`}
                          title="Ubah Kegiatan"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-700"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <DeleteKegiatanButton
                          kegiatanId={item.id}
                          judul={item.judul}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}