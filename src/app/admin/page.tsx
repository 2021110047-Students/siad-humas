import type { Metadata } from 'next';
import Link from 'next/link';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Camera,
  Clock,
  FolderPlus,
  Images,
  MapPin,
  Users,
  Video,
} from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { getAdminDashboardData } from '@/services/dashboard.service';

export const metadata: Metadata = {
  title: 'Dashboard Admin — SIAD Humas',
};

export default async function AdminDashboardPage() {
  const { profile } = await requireAdmin();
  const { stats, recentKegiatan, recentLogs } = await getAdminDashboardData();

  const statCards = [
    {
      label: 'Total Kegiatan',
      value: stats.totalKegiatan,
      unit: 'Agenda',
      icon: CalendarDays,
      bgIcon: 'bg-blue-50 text-blue-700',
      href: '/admin/kegiatan',
    },
    {
      label: 'Dokumentasi Foto',
      value: stats.totalFoto,
      unit: 'File Foto',
      icon: Camera,
      bgIcon: 'bg-emerald-50 text-emerald-700',
      href: '/admin/dokumentasi',
    },
    {
      label: 'Dokumentasi Video',
      value: stats.totalVideo,
      unit: 'File Video',
      icon: Video,
      bgIcon: 'bg-amber-50 text-amber-700',
      href: '/admin/dokumentasi',
    },
    {
      label: 'Pengguna Aktif',
      value: stats.totalUserAktif,
      unit: 'Akun Internal',
      icon: Users,
      bgIcon: 'bg-indigo-50 text-indigo-700',
      href: '/admin/pengguna',
    },
  ];

  const formatTanggal = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'dd MMM yyyy', { locale: localeId });
    } catch {
      return dateStr;
    }
  };

  const formatWaktuLog = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'dd MMM yyyy, HH:mm', {
        locale: localeId,
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner Sambutan & Pintasan Cepat */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/kegiatan"
            className="inline-flex min-w-44 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
          >
            <FolderPlus className="h-4 w-4 shrink-0" />
            <span>Kelola Kegiatan</span>
          </Link>
          <Link
            href="/admin/dokumentasi"
            className="inline-flex min-w-44 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
          >
            <Images className="h-4 w-4 shrink-0" />
            <span>Arsip Media</span>
          </Link>
        </div>
          <Link
            href="/admin/dokumentasi"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Images className="h-4 w-4 text-slate-500" />
            <span>Arsip Media</span>
          </Link>
        </div>
      </div>

      {/* 4 Kartu Statistik Utama */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-blue-300 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  {card.label}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.bgIcon}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-slate-900">
                  {card.value}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  {card.unit}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Konten 2 Kolom: Kegiatan Terbaru & Log Aktivitas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Daftar Kegiatan Terbaru */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kegiatan Terbaru
              </h2>
              <p className="text-xs text-slate-500">
                5 agenda dokumentasi humas terakhir yang tercatat
              </p>
            </div>
            <Link
              href="/admin/kegiatan"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentKegiatan.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
              <CalendarDays className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                Belum ada data kegiatan
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Mulai tambahkan agenda kegiatan humas pada menu Manajemen
                Kegiatan.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentKegiatan.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        {item.kategori}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatTanggal(item.tanggal_kegiatan)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                      {item.judul}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
                      <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                      <span>{item.lokasi}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                      <Camera className="h-3.5 w-3.5" />
                      {item.jumlah_foto}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
                      <Video className="h-3.5 w-3.5" />
                      {item.jumlah_video}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Kolom Kanan: Log Aktivitas Admin */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Log Aktivitas Admin
              </h2>
              <p className="text-xs text-slate-500">
                Riwayat akses dan perubahan sistem terbaru
              </p>
            </div>
            <Activity className="h-4 w-4 text-slate-400" />
          </div>

          {recentLogs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
              <Clock className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                Belum ada riwayat aktivitas
              </p>
            </div>
          ) : (
            <ol className="space-y-4">
              {recentLogs.map((log) => (
                <li key={log.id} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {log.aktivitas}
                    </p>
                    {log.keterangan && (
                      <p className="mt-0.5 text-xs text-slate-600">
                        {log.keterangan}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-slate-400">
                      {log.admin_nama} • {formatWaktuLog(log.created_at)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}