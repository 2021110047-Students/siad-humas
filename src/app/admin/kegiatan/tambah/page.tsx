import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { KegiatanForm } from '@/components/admin/kegiatan/KegiatanForm';

export const metadata: Metadata = {
  title: 'Tambah Kegiatan — SIAD Humas',
};

export default function TambahKegiatanPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link href="/admin/kegiatan" className="hover:text-blue-700">
          Manajemen Kegiatan
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-800">Tambah Kegiatan</span>
      </nav>

      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Tambah Kegiatan Baru
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Isi informasi agenda kegiatan humas di bawah ini sebelum mengunggah
          file dokumentasi.
        </p>
      </div>

      <KegiatanForm mode="create" />
    </div>
  );
}