'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { deleteKegiatanAction } from '@/app/admin/kegiatan/actions';

interface DeleteKegiatanButtonProps {
  kegiatanId: string;
  judul: string;
  redirectAfterDelete?: boolean;
  variant?: 'icon' | 'button';
}

export function DeleteKegiatanButton({
  kegiatanId,
  judul,
  redirectAfterDelete = false,
  variant = 'icon',
}: DeleteKegiatanButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleConfirmDelete = () => {
    setErrorMsg(null);
    startTransition(async () => {
      const result = await deleteKegiatanAction(kegiatanId);
      if (result.error) {
        setErrorMsg(result.error);
        return;
      }
      setOpen(false);
      if (redirectAfterDelete) {
        router.push('/admin/kegiatan');
      }
      router.refresh();
    });
  };

  return (
    <>
      {variant === 'button' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
        >
          <Trash2 className="h-4 w-4" />
          <span>Hapus Kegiatan</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Hapus Kegiatan"
          aria-label={`Hapus kegiatan ${judul}`}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}

      {open && (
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
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Hapus Kegiatan Ini?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Anda akan menghapus kegiatan{' '}
                  <span className="font-semibold text-slate-900">
                    &ldquo;{judul}&rdquo;
                  </span>
                  . Seluruh file foto dan video yang terhubung dengan kegiatan
                  ini juga akan dihapus permanen.
                </p>
              </div>
            </div>

            {errorMsg && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setOpen(false)}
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