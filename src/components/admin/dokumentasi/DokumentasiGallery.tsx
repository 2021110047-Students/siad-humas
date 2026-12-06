'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  CalendarDays,
  Camera,
  Download,
  Eye,
  Loader2,
  Play,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { formatFileSize } from '@/lib/validations/dokumentasi';
import { deleteDokumentasiAction } from '@/app/admin/dokumentasi/actions';
import type { DokumentasiItem } from '@/services/dokumentasi.service';

interface DokumentasiGalleryProps {
  items: DokumentasiItem[];
}

export function DokumentasiGallery({ items }: DokumentasiGalleryProps) {
  const router = useRouter();
  const [previewItem, setPreviewItem] = useState<DokumentasiItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DokumentasiItem | null>(
    null
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setDeleteError(null);

    startTransition(async () => {
      const result = await deleteDokumentasiAction(deleteTarget.id);
      if (result.error) {
        setDeleteError(result.error);
        return;
      }
      setDeleteTarget(null);
      if (previewItem?.id === deleteTarget.id) {
        setPreviewItem(null);
      }
      router.refresh();
    });
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition hover:border-blue-300 hover:shadow-md"
          >
            {/* Thumbnail Media */}
            <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
              {item.signed_url ? (
                item.tipe === 'foto' ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.signed_url}
                    alt={item.nama_file}
                    loading="lazy"
                    onClick={() => setPreviewItem(item)}
                    className="h-full w-full cursor-pointer object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="relative flex h-full w-full items-center justify-center bg-slate-900 text-white"
                  >
                    <video
                      src={item.signed_url}
                      preload="metadata"
                      muted
                      className="h-full w-full object-cover opacity-75"
                    />
                    <span className="absolute flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </button>
                )
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                  Pratinjau tidak tersedia
                </div>
              )}

              {/* Badge Tipe Media */}
              <span
                className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold shadow-xs ${
                  item.tipe === 'foto'
                    ? 'bg-emerald-600/95 text-white'
                    : 'bg-amber-600/95 text-white'
                }`}
              >
                {item.tipe === 'foto' ? (
                  <>
                    <Camera className="h-3 w-3" />
                    <span>Foto</span>
                  </>
                ) : (
                  <>
                    <Video className="h-3 w-3" />
                    <span>Video</span>
                  </>
                )}
              </span>
            </div>

            {/* Metadata & Tombol Aksi */}
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <p
                  title={item.nama_file}
                  className="truncate text-sm font-semibold text-slate-900"
                >
                  {item.nama_file}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {formatFileSize(item.ukuran_file)}
                </p>

                <Link
                  href={`/admin/kegiatan/${item.kegiatan_id}`}
                  className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800"
                >
                  <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.kegiatan_judul}</span>
                </Link>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Pratinjau</span>
                </button>

                <div className="flex items-center gap-1">
                  {item.signed_url && (
                    <a
                      href={item.signed_url}
                      download={item.nama_file}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Unduh file"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setDeleteTarget(item);
                    }}
                    title="Hapus file"
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Modal Lightbox Pratinjau Foto / Video */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-slate-900 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {previewItem.nama_file}
                </p>
                <p className="truncate text-xs text-slate-400">
                  {previewItem.kegiatan_judul} •{' '}
                  {formatFileSize(previewItem.ukuran_file)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {previewItem.signed_url && (
                  <a
                    href={previewItem.signed_url}
                    download={previewItem.nama_file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Unduh</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-auto bg-black p-4">
              {previewItem.signed_url ? (
                previewItem.tipe === 'foto' ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewItem.signed_url}
                    alt={previewItem.nama_file}
                    className="max-h-[75vh] w-auto rounded-lg object-contain"
                  />
                ) : (
                  <video
                    src={previewItem.signed_url}
                    controls
                    autoPlay
                    className="max-h-[75vh] w-full rounded-lg"
                  />
                )
              ) : (
                <p className="text-sm text-slate-400">
                  Media tidak dapat dimuat.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Media */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900">
                  Hapus File Dokumentasi?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  File{' '}
                  <span className="font-semibold break-all text-slate-900">
                    &ldquo;{deleteTarget.nama_file}&rdquo;
                  </span>{' '}
                  akan dihapus permanen dari penyimpanan arsip humas.
                </p>
              </div>
            </div>

            {deleteError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-70"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <span>Ya, Hapus</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}