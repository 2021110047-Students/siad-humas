'use client';

import { useState, useTransition } from 'react';
import {
  Building2,
  FolderArchive,
  Globe,
  Image as ImageIcon,
  AtSign,
  Share2,
  PlaySquare,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { PengaturanInstansi } from '@/services/pengaturan.service';
import { updatePengaturanAction } from '@/app/admin/pengaturan/actions';

interface PengaturanClientProps {
  initialData: PengaturanInstansi;
}

export default function PengaturanClient({
  initialData,
}: PengaturanClientProps) {
  const [namaInstansi, setNamaInstansi] = useState(initialData.nama_instansi);
  const [logo, setLogo] = useState(initialData.logo);
  const [logoError, setLogoError] = useState(false);
  const [website, setWebsite] = useState(initialData.website);
  const [instagram, setInstagram] = useState(initialData.instagram);
  const [facebook, setFacebook] = useState(initialData.facebook);
  const [youtube, setYoutube] = useState(initialData.youtube);
  const [tiktok, setTiktok] = useState(initialData.tiktok ?? '');
  const [threads, setThreads] = useState(initialData.threads ?? '');

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await updatePengaturanAction({
        nama_instansi: namaInstansi,
        logo,
        website,
        instagram,
        facebook,
        youtube,
        tiktok,
        threads,
      });

      setFeedback({
        type: res.success ? 'success' : 'error',
        message: res.message,
      });
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Pengaturan Instansi
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola identitas instansi, logo resmi, serta tautan portal dan media sosial Humas.
        </p>
      </div>

      {/* Pratinjau Identitas Sistem */}
      <div className="rounded-2xl border border-blue-100 bg-linear-to-r from-blue-50/80 via-white to-slate-50 p-5 shadow-2xs">
        <p className="mb-3 text-[11px] font-semibold tracking-wider text-blue-700 uppercase">
          Pratinjau Identitas Aplikasi
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            {logo.trim() && !logoError ? (
              <img
                src={logo.trim()}
                alt="Logo Instansi"
                onError={() => setLogoError(true)}
                className="h-12 w-12 shrink-0 rounded-2xl border border-slate-200 bg-white object-contain p-1 shadow-xs"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-xs">
                <FolderArchive className="h-6 w-6" />
              </div>
            )}

            <div>
              <h2 className="text-base font-bold text-slate-900">
                SIAD Humas
              </h2>
              <p className="text-xs font-medium text-slate-600">
                {namaInstansi.trim() || 'Instansi Pemerintah'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-slate-600">
            {website && (
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                Website
              </span>
            )}
            {instagram && (
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                Instagram
              </span>
            )}
            {facebook && (
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                Facebook
              </span>
            )}
            {youtube && (
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                YouTube
              </span>
            )}
            {tiktok && (
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                TikTok
              </span>
            )}
            {threads && (
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                Threads
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Form Pengaturan */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <Building2 className="h-5 w-5 text-blue-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Identitas & Kanal Resmi Humas
            </h3>
            <p className="text-xs text-slate-500">
              Perubahan nama instansi langsung diperbarui pada sidebar admin dan halaman login.
            </p>
          </div>
        </div>

        {feedback && (
          <div
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama Instansi <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={namaInstansi}
              onChange={(e) => setNamaInstansi(e.target.value)}
              placeholder="Contoh: Pemerintah Kota Palembang"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              URL Logo Instansi
            </label>
            <div className="relative">
              <ImageIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={logo}
                onChange={(e) => {
                  setLogoError(false);
                  setLogo(e.target.value);
                }}
                placeholder="https://instansi.go.id/logo.png"
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Website Resmi
            </label>
            <div className="relative">
              <Globe className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://humas.instansi.go.id"
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Instagram Resmi
            </label>
            <div className="relative">
              <AtSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/humasinstansi"
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Facebook Resmi
            </label>
            <div className="relative">
              <Share2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="https://facebook.com/humasinstansi"
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              YouTube Resmi
            </label>
            <div className="relative">
              <PlaySquare className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="https://youtube.com/@humasinstansi"
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              TikTok Resmi
            </label>
            <div className="relative">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              >
                <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
              </svg>
              <input
                type="text"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                placeholder="https://www.tiktok.com/@humasinstansi"
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Threads Resmi
            </label>
            <div className="relative">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              >
                <path d="M19 12a7 7 0 1 0-7 7c3.87 0 6.5-2.1 6.5-5.2 0-2.5-1.7-4.1-4.1-4.1-2.1 0-3.6 1.3-3.6 3.1 0 1.6 1.2 2.7 2.8 2.7 1.5 0 2.5-.9 2.6-2.3V9.5" />
              </svg>
              <input
                type="text"
                value={threads}
                onChange={(e) => setThreads(e.target.value)}
                placeholder="https://www.threads.net/@humasinstansi"
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 disabled:opacity-60"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Simpan Pengaturan</span>
          </button>
        </div>
      </form>
    </div>
  );
}