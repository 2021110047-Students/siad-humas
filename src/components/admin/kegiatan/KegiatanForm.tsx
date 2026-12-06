'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  FileText,
  Loader2,
  MapPin,
  Save,
  Tag,
} from 'lucide-react';
import {
  KATEGORI_KEGIATAN,
  kegiatanSchema,
  type KegiatanInput,
} from '@/lib/validations/kegiatan';
import {
  createKegiatanAction,
  updateKegiatanAction,
} from '@/app/admin/kegiatan/actions';

interface KegiatanFormProps {
  mode: 'create' | 'edit';
  kegiatanId?: string;
  defaultValues?: KegiatanInput;
}

export function KegiatanForm({
  mode,
  kegiatanId,
  defaultValues,
}: KegiatanFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<KegiatanInput>({
    resolver: zodResolver(kegiatanSchema),
    defaultValues: defaultValues ?? {
      judul: '',
      kategori: KATEGORI_KEGIATAN[0],
      tanggal_kegiatan: new Date().toISOString().split('T')[0],
      lokasi: '',
      deskripsi: '',
    },
  });

  const onSubmit = (values: KegiatanInput) => {
    setServerError(null);
    startTransition(async () => {
      const result =
        mode === 'edit' && kegiatanId
          ? await updateKegiatanAction(kegiatanId, values)
          : await createKegiatanAction(values);

      if (result.error) {
        setServerError(result.error);
        return;
      }

      router.push('/admin/kegiatan');
      router.refresh();
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8"
      noValidate
    >
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Judul Kegiatan */}
      <div className="space-y-1.5">
        <label
          htmlFor="judul"
          className="block text-sm font-semibold text-slate-800"
        >
          Judul Kegiatan <span className="text-red-600">*</span>
        </label>
        <input
          id="judul"
          type="text"
          placeholder="Contoh: Rapat Koordinasi Kehumasan Triwulan IV"
          disabled={isPending}
          {...register('judul')}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none disabled:bg-slate-50"
        />
        {errors.judul && (
          <p className="text-xs font-medium text-red-600">
            {errors.judul.message}
          </p>
        )}
      </div>

      {/* Grid Kategori & Tanggal Kegiatan */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="kategori"
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
          >
            <Tag className="h-4 w-4 text-slate-400" />
            <span>
              Kategori Kegiatan <span className="text-red-600">*</span>
            </span>
          </label>
          <select
            id="kategori"
            disabled={isPending}
            {...register('kategori')}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none disabled:bg-slate-50"
          >
            {KATEGORI_KEGIATAN.map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </select>
          {errors.kategori && (
            <p className="text-xs font-medium text-red-600">
              {errors.kategori.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="tanggal_kegiatan"
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
          >
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>
              Tanggal Pelaksanaan <span className="text-red-600">*</span>
            </span>
          </label>
          <input
            id="tanggal_kegiatan"
            type="date"
            disabled={isPending}
            {...register('tanggal_kegiatan')}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none disabled:bg-slate-50"
          />
          {errors.tanggal_kegiatan && (
            <p className="text-xs font-medium text-red-600">
              {errors.tanggal_kegiatan.message}
            </p>
          )}
        </div>
      </div>

      {/* Lokasi Kegiatan */}
      <div className="space-y-1.5">
        <label
          htmlFor="lokasi"
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
        >
          <MapPin className="h-4 w-4 text-slate-400" />
          <span>
            Lokasi Kegiatan <span className="text-red-600">*</span>
          </span>
        </label>
        <input
          id="lokasi"
          type="text"
          placeholder="Contoh: Aula Utama Gedung Kantor / Ruang Rapat Lt. 2"
          disabled={isPending}
          {...register('lokasi')}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none disabled:bg-slate-50"
        />
        {errors.lokasi && (
          <p className="text-xs font-medium text-red-600">
            {errors.lokasi.message}
          </p>
        )}
      </div>

      {/* Deskripsi Kegiatan */}
      <div className="space-y-1.5">
        <label
          htmlFor="deskripsi"
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
        >
          <FileText className="h-4 w-4 text-slate-400" />
          <span>Deskripsi / Ringkasan Agenda</span>
        </label>
        <textarea
          id="deskripsi"
          rows={4}
          placeholder="Tuliskan keterangan singkat mengenai tujuan, peserta, atau hasil utama kegiatan..."
          disabled={isPending}
          {...register('deskripsi')}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none disabled:bg-slate-50"
        />
        {errors.deskripsi && (
          <p className="text-xs font-medium text-red-600">
            {errors.deskripsi.message}
          </p>
        )}
      </div>

      {/* Tombol Aksi */}
      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
        <Link
          href="/admin/kegiatan"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Batal</span>
        </Link>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>
                {mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Kegiatan'}
              </span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}