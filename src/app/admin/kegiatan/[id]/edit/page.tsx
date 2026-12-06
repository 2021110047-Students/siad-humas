import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { getKegiatanById } from '@/services/kegiatan.service';
import { KegiatanForm } from '@/components/admin/kegiatan/KegiatanForm';

export const metadata: Metadata = {
  title: 'Edit Kegiatan — SIAD Humas',
};

interface EditKegiatanPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditKegiatanPage({
  params,
}: EditKegiatanPageProps) {
  const { id } = await params;
  const kegiatan = await getKegiatanById(id);

  if (!kegiatan) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link href="/admin/kegiatan" className="hover:text-blue-700">
          Manajemen Kegiatan
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/admin/kegiatan/${kegiatan.id}`}
          className="max-w-45 truncate hover:text-blue-700"
        >
          {kegiatan.judul}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-800">Edit</span>
      </nav>

      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Ubah Data Kegiatan
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Perbarui judul, kategori, tanggal pelaksanaan, lokasi, atau deskripsi
          kegiatan.
        </p>
      </div>

      <KegiatanForm
        mode="edit"
        kegiatanId={kegiatan.id}
        defaultValues={{
          judul: kegiatan.judul,
          kategori: kegiatan.kategori,
          tanggal_kegiatan: kegiatan.tanggal_kegiatan,
          lokasi: kegiatan.lokasi,
          deskripsi: kegiatan.deskripsi ?? '',
        }}
      />
    </div>
  );
}