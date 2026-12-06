'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  FileImage,
  FileVideo,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  formatFileSize,
  validateMediaMetadata,
} from '@/lib/validations/dokumentasi';
import {
  confirmUploadDokumentasiAction,
  prepareUploadDokumentasiAction,
} from '@/app/admin/dokumentasi/actions';
import type { KegiatanOption } from '@/services/dokumentasi.service';

interface UploadQueueItem {
  id: string;
  file: File;
  status: 'ready' | 'invalid' | 'uploading' | 'done' | 'error';
  message?: string;
}

interface UploadDokumentasiModalProps {
  kegiatanOptions: KegiatanOption[];
  defaultKegiatanId?: string;
  autoOpen?: boolean;
}

export function UploadDokumentasiModal({
  kegiatanOptions,
  defaultKegiatanId,
  autoOpen = false,
}: UploadDokumentasiModalProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(autoOpen);
  const [selectedKegiatanId, setSelectedKegiatanId] = useState(
    defaultKegiatanId &&
      kegiatanOptions.some((k) => k.id === defaultKegiatanId)
      ? defaultKegiatanId
      : (kegiatanOptions[0]?.id ?? '')
  );
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const newItems: UploadQueueItem[] = Array.from(fileList).map((file) => {
      const check = validateMediaMetadata(file.type, file.size);
      return {
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        status: check.valid ? 'ready' : 'invalid',
        message: check.valid ? undefined : check.error,
      };
    });

    setQueue((prev) => [...prev, ...newItems]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeQueueItem = (itemId: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleClose = () => {
    if (isUploading) return;
    setOpen(false);
    setGlobalError(null);
    setQueue([]);
  };

  const handleStartUpload = async () => {
    setGlobalError(null);

    if (!selectedKegiatanId) {
      setGlobalError('Pilih kegiatan tujuan sebelum mengunggah file.');
      return;
    }

    const readyItems = queue.filter((item) => item.status === 'ready');
    if (readyItems.length === 0) {
      setGlobalError('Tambahkan minimal satu file foto atau video yang valid.');
      return;
    }

    setIsUploading(true);
    const supabase = createClient();
    let successCount = 0;

    for (const item of readyItems) {
      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id ? { ...q, status: 'uploading', message: undefined } : q
        )
      );

      // 1. Minta Signed Upload URL dari server
      const prep = await prepareUploadDokumentasiAction({
        kegiatanId: selectedKegiatanId,
        fileName: item.file.name,
        fileType: item.file.type,
        fileSize: item.file.size,
      });

      if (prep.error || !prep.token || !prep.filePath || !prep.tipe) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'error',
                  message: prep.error ?? 'Gagal menyiapkan unggahan.',
                }
              : q
          )
        );
        continue;
      }

      // 2. Unggah file langsung ke Supabase Storage via Signed URL
      const { error: uploadErr } = await supabase.storage
        .from('dokumentasi')
        .uploadToSignedUrl(prep.filePath, prep.token, item.file, {
          contentType: item.file.type,
        });

      if (uploadErr) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'error', message: uploadErr.message }
              : q
          )
        );
        continue;
      }

      // 3. Simpan metadata arsip ke database
      const confirm = await confirmUploadDokumentasiAction({
        kegiatanId: selectedKegiatanId,
        namaFile: item.file.name,
        filePath: prep.filePath,
        tipe: prep.tipe,
        ukuranFile: item.file.size,
      });

      if (confirm.error) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'error', message: confirm.error }
              : q
          )
        );
        continue;
      }

      successCount += 1;
      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? { ...q, status: 'done', message: 'Berhasil diunggah' }
            : q
        )
      );
    }

    setIsUploading(false);

    if (successCount > 0) {
      router.refresh();
    }
  };

  const validCount = queue.filter((q) => q.status === 'ready').length;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
      >
        <Plus className="h-4 w-4" />
        <span>Unggah Dokumentasi</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            {/* Header Modal */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Unggah Arsip Foto & Video
                </h2>
                <p className="text-xs text-slate-500">
                  Pilih agenda kegiatan dan unggah satu atau beberapa file media
                  sekaligus.
                </p>
              </div>
              <button
                type="button"
                disabled={isUploading}
                onClick={handleClose}
                aria-label="Tutup modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Isi Modal */}
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {globalError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{globalError}</span>
                </div>
              )}

              {/* Pilih Kegiatan */}
              <div className="space-y-1.5">
                <label
                  htmlFor="kegiatan_upload"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Agenda Kegiatan Tujuan <span className="text-red-600">*</span>
                </label>
                {kegiatanOptions.length === 0 ? (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                    Belum ada agenda kegiatan. Buat kegiatan terlebih dahulu di
                    menu Manajemen Kegiatan sebelum mengunggah media.
                  </p>
                ) : (
                  <select
                    id="kegiatan_upload"
                    disabled={isUploading}
                    value={selectedKegiatanId}
                    onChange={(e) => setSelectedKegiatanId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none disabled:bg-slate-50"
                  >
                    {kegiatanOptions.map((keg) => (
                      <option key={keg.id} value={keg.id}>
                        {keg.judul} ({keg.tanggal_kegiatan})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Dropzone Pilih File */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                  disabled={isUploading || kegiatanOptions.length === 0}
                  onChange={(e) => handleFilesSelected(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploading || kegiatanOptions.length === 0}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-blue-500 hover:bg-blue-50/40 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                    <CloudUpload className="h-6 w-6" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    Klik untuk memilih file foto atau video
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Foto: JPG, PNG, WEBP (Maks. 10 MB) • Video: MP4, WEBM, MOV
                    (Maks. 100 MB)
                  </p>
                </button>
              </div>

              {/* Daftar Antrean File */}
              {queue.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Daftar File Dipilih ({queue.length})
                  </p>
                  <div className="max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                    {queue.map((item) => {
                      const isVideo = item.file.type.startsWith('video/');
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {isVideo ? (
                              <FileVideo className="h-5 w-5 shrink-0 text-amber-600" />
                            ) : (
                              <FileImage className="h-5 w-5 shrink-0 text-emerald-600" />
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-800">
                                {item.file.name}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="text-slate-400">
                                  {formatFileSize(item.file.size)}
                                </span>
                                {item.status === 'invalid' && (
                                  <span className="font-medium text-red-600">
                                    • {item.message}
                                  </span>
                                )}
                                {item.status === 'uploading' && (
                                  <span className="font-medium text-blue-600">
                                    • Mengunggah...
                                  </span>
                                )}
                                {item.status === 'done' && (
                                  <span className="font-medium text-emerald-600">
                                    • Selesai
                                  </span>
                                )}
                                {item.status === 'error' && (
                                  <span className="font-medium text-red-600">
                                    • {item.message}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0">
                            {item.status === 'uploading' && (
                              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                            )}
                            {item.status === 'done' && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            )}
                            {(item.status === 'ready' ||
                              item.status === 'invalid' ||
                              item.status === 'error') &&
                              !isUploading && (
                                <button
                                  type="button"
                                  onClick={() => removeQueueItem(item.id)}
                                  title="Hapus dari daftar"
                                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Modal */}
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
              <button
                type="button"
                disabled={isUploading}
                onClick={handleClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={
                  isUploading ||
                  validCount === 0 ||
                  kegiatanOptions.length === 0
                }
                onClick={handleStartUpload}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Mengunggah...</span>
                  </>
                ) : (
                  <>
                    <CloudUpload className="h-4 w-4" />
                    <span>Mulai Unggah ({validCount})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}