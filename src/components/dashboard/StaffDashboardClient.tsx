'use client';

import { useMemo, useState, useTransition } from 'react';
import {
  CalendarDays,
  Images,
  Video,
  Search,
  Download,
  Eye,
  X,
  MapPin,
  User,
  UserCircle2,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileImage,
  Play,
} from 'lucide-react';
import type { KegiatanListItem } from '@/services/kegiatan.service';
import type { DokumentasiItem } from '@/services/dokumentasi.service';
import {
  updateStaffProfileAction,
  changeStaffPasswordAction,
} from '@/app/dashboard/actions';

interface StaffDashboardClientProps {
  profile: {
    id: string;
    nama: string;
    username: string;
    email: string;
  };
  stats: {
    totalKegiatan: number;
    totalFoto: number;
    totalVideo: number;
  };
  kegiatanList: KegiatanListItem[];
  dokumentasiList: DokumentasiItem[];
}

type ActiveTab = 'galeri' | 'kegiatan' | 'profil';

export default function StaffDashboardClient({
  profile,
  stats,
  kegiatanList,
  dokumentasiList,
}: StaffDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('galeri');

  // Filter Galeri Dokumentasi
  const [docSearch, setDocSearch] = useState('');
  const [docTipe, setDocTipe] = useState<'semua' | 'foto' | 'video'>('semua');
  const [docKegiatanId, setDocKegiatanId] = useState<string>('semua');
  const [previewDoc, setPreviewDoc] = useState<DokumentasiItem | null>(null);

  // Filter & Detail Kegiatan
  const [kegiatanSearch, setKegiatanSearch] = useState('');
  const [selectedKegiatan, setSelectedKegiatan] =
    useState<KegiatanListItem | null>(null);

  // Form Profil Mandiri
  const [nama, setNama] = useState(profile.nama);
  const [username, setUsername] = useState(profile.username);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isSavingProfile, startProfileTransition] = useTransition();

  // Form Password Mandiri
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isSavingPassword, startPasswordTransition] = useTransition();

  const filteredDokumentasi = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    return dokumentasiList.filter((item) => {
      const matchSearch =
        !q ||
        item.nama_file.toLowerCase().includes(q) ||
        item.kegiatan_judul.toLowerCase().includes(q);
      const matchTipe = docTipe === 'semua' || item.tipe === docTipe;
      const matchKegiatan =
        docKegiatanId === 'semua' || item.kegiatan_id === docKegiatanId;
      return matchSearch && matchTipe && matchKegiatan;
    });
  }, [dokumentasiList, docSearch, docTipe, docKegiatanId]);

  const filteredKegiatan = useMemo(() => {
    const q = kegiatanSearch.trim().toLowerCase();
    return kegiatanList.filter(
      (k) =>
        !q ||
        k.judul.toLowerCase().includes(q) ||
        k.lokasi.toLowerCase().includes(q) ||
        (k.deskripsi ?? '').toLowerCase().includes(q)
    );
  }, [kegiatanList, kegiatanSearch]);

  const selectedKegiatanDocs = useMemo(() => {
    if (!selectedKegiatan) return [];
    return dokumentasiList.filter(
      (d) => d.kegiatan_id === selectedKegiatan.id
    );
  }, [dokumentasiList, selectedKegiatan]);

  function formatTanggal(dateStr: string) {
    if (!dateStr) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(dateStr));
  }

  function formatSize(bytes: number | null) {
    if (!bytes) return '-';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function handleSaveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileFeedback(null);
    startProfileTransition(async () => {
      const res = await updateStaffProfileAction({ nama, username });
      setProfileFeedback({
        type: res.success ? 'success' : 'error',
        message: res.message,
      });
    });
  }

  function handleChangePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPasswordFeedback(null);
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        message: 'Konfirmasi password baru tidak cocok.',
      });
      return;
    }

    startPasswordTransition(async () => {
      const res = await changeStaffPasswordAction({
        currentPassword,
        newPassword,
      });
      if (res.success) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
      setPasswordFeedback({
        type: res.success ? 'success' : 'error',
        message: res.message,
      });
    });
  }

  return (
    <div className="space-y-6">
      {/* Kartu Statistik Ringkas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Agenda Kegiatan
            </span>
            <div className="rounded-xl bg-blue-50 p-2 text-blue-700">
              <CalendarDays className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalKegiatan}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Arsip Dokumentasi Foto
            </span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
              <Images className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalFoto}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Arsip Dokumentasi Video
            </span>
            <div className="rounded-xl bg-indigo-50 p-2 text-indigo-700">
              <Video className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalVideo}
          </p>
        </div>
      </div>

      {/* Navigasi Tab Portal Staff */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('galeri')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'galeri'
              ? 'bg-blue-700 text-white shadow-2xs'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Images className="h-4 w-4" />
          <span>Galeri Dokumentasi</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('kegiatan')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'kegiatan'
              ? 'bg-blue-700 text-white shadow-2xs'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          <span>Daftar Kegiatan</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profil')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'profil'
              ? 'bg-blue-700 text-white shadow-2xs'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UserCircle2 className="h-4 w-4" />
          <span>Profil & Password</span>
        </button>
      </div>

      {/* TAB 1: GALERI DOKUMENTASI */}
      {activeTab === 'galeri' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs md:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={docSearch}
                onChange={(e) => setDocSearch(e.target.value)}
                placeholder="Cari nama file atau judul kegiatan..."
                className="w-full rounded-xl border border-slate-300 py-2 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <select
              value={docTipe}
              onChange={(e) =>
                setDocTipe(e.target.value as 'semua' | 'foto' | 'video')
              }
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="semua">Semua Media</option>
              <option value="foto">Foto Saja</option>
              <option value="video">Video Saja</option>
            </select>

            <select
              value={docKegiatanId}
              onChange={(e) => setDocKegiatanId(e.target.value)}
              className="max-w-xs rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="semua">Semua Agenda Kegiatan</option>
              {kegiatanList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.judul}
                </option>
              ))}
            </select>
          </div>

          {filteredDokumentasi.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Tidak ada arsip dokumentasi yang sesuai dengan kriteria pencarian.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDokumentasi.map((doc) => (
                <div
                  key={doc.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition hover:border-blue-300"
                >
                  <div
                    onClick={() => setPreviewDoc(doc)}
                    className="relative flex aspect-video cursor-pointer items-center justify-center overflow-hidden bg-slate-100"
                  >
                    {doc.signed_url && doc.tipe === 'foto' ? (
                      <img
                        src={doc.signed_url}
                        alt={doc.nama_file}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : doc.signed_url && doc.tipe === 'video' ? (
                      <div className="relative flex h-full w-full items-center justify-center bg-slate-900">
                        <video
                          src={doc.signed_url}
                          className="h-full w-full object-cover opacity-75"
                          muted
                        />
                        <div className="absolute flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-blue-700 shadow-md">
                          <Play className="ml-0.5 h-5 w-5" />
                        </div>
                      </div>
                    ) : (
                      <FileImage className="h-10 w-10 text-slate-400" />
                    )}

                    <span
                      className={`absolute top-2.5 left-2.5 rounded-lg px-2 py-0.5 text-[11px] font-semibold uppercase ${
                        doc.tipe === 'video'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {doc.tipe}
                    </span>
                  </div>

                  <div className="space-y-2 p-4">
                    <p
                      className="truncate text-sm font-bold text-slate-900"
                      title={doc.nama_file}
                    >
                      {doc.nama_file}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {doc.kegiatan_judul}
                    </p>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                      <span>{formatSize(doc.ukuran_file)}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Lihat</span>
                        </button>
                        {doc.signed_url && (
                          <a
                            href={doc.signed_url}
                            download={doc.nama_file}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 font-medium text-blue-700 hover:bg-blue-100"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Unduh</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DAFTAR KEGIATAN */}
      {activeTab === 'kegiatan' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={kegiatanSearch}
                onChange={(e) => setKegiatanSearch(e.target.value)}
                placeholder="Cari nama kegiatan, lokasi, atau deskripsi..."
                className="w-full rounded-xl border border-slate-300 py-2 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredKegiatan.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                Belum ada data kegiatan yang ditemukan.
              </div>
            ) : (
              filteredKegiatan.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-blue-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{formatTanggal(item.tanggal_kegiatan)}</span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                        {item.jumlah_foto} Foto • {item.jumlah_video} Video
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-bold text-slate-900">
                      {item.judul}
                    </h3>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{item.lokasi}</span>
                    </div>

                    {item.deskripsi && (
                      <p className="mt-2.5 line-clamp-2 text-xs text-slate-600">
                        {item.deskripsi}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <User className="h-3 w-3" />
                      {item.dibuat_oleh}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedKegiatan(item)}
                      className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      Lihat Detail & Arsip
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PROFIL & PASSWORD */}
      {activeTab === 'profil' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <UserCircle2 className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                Informasi Profil Saya
              </h3>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {profileFeedback && (
                <div
                  className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                    profileFeedback.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {profileFeedback.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{profileFeedback.message}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Terdaftar
                </label>
                <input
                  type="email"
                  disabled
                  value={profile.email}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {isSavingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Simpan Profil</span>
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <KeyRound className="h-5 w-5 text-amber-600" />
              <h3 className="text-base font-bold text-slate-900">
                Ubah Password Akun
              </h3>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              {passwordFeedback && (
                <div
                  className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                    passwordFeedback.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {passwordFeedback.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{passwordFeedback.message}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password Saat Ini
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password Baru (Min. 8 Karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingPassword}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {isSavingPassword && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>Perbarui Password</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL LIGHTBOX PRATINJAU DOKUMENTASI */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="min-w-0">
                <h4 className="truncate text-sm font-bold text-slate-900">
                  {previewDoc.nama_file}
                </h4>
                <p className="truncate text-xs text-slate-500">
                  {previewDoc.kegiatan_judul}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex max-h-[75vh] items-center justify-center bg-slate-950 p-4">
              {previewDoc.signed_url ? (
                previewDoc.tipe === 'video' ? (
                  <video
                    src={previewDoc.signed_url}
                    controls
                    autoPlay
                    className="max-h-[68vh] w-auto rounded-lg"
                  />
                ) : (
                  <img
                    src={previewDoc.signed_url}
                    alt={previewDoc.nama_file}
                    className="max-h-[68vh] w-auto rounded-lg object-contain"
                  />
                )
              ) : (
                <p className="py-16 text-sm text-slate-400">
                  Pratinjau media tidak tersedia.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAIL KEGIATAN */}
      {selectedKegiatan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-medium text-blue-700">
                  {formatTanggal(selectedKegiatan.tanggal_kegiatan)}
                </span>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {selectedKegiatan.judul}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Lokasi: {selectedKegiatan.lokasi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedKegiatan(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedKegiatan.deskripsi && (
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {selectedKegiatan.deskripsi}
              </p>
            )}

            <div className="mt-5">
              <h4 className="mb-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
                Arsip Dokumentasi Terkait ({selectedKegiatanDocs.length})
              </h4>

              {selectedKegiatanDocs.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                  Belum ada file dokumentasi untuk kegiatan ini.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {selectedKegiatanDocs.map((d) => (
                    <div
                      key={d.id}
                      onClick={() => {
                        setSelectedKegiatan(null);
                        setPreviewDoc(d);
                      }}
                      className="cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-blue-400"
                    >
                      <div className="aspect-video bg-slate-200">
                        {d.signed_url && d.tipe === 'foto' ? (
                          <img
                            src={d.signed_url}
                            alt={d.nama_file}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-slate-800 text-white">
                            <Video className="h-6 w-6" />
                          </div>
                        )}
                      </div>
                      <p className="truncate p-2 text-[11px] font-medium text-slate-700">
                        {d.nama_file}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}