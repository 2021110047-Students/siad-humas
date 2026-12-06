'use client';

import { useMemo, useState } from 'react';
import {
  Activity,
  Search,
  Calendar,
  Image as ImageIcon,
  Users,
  Clock,
  Shield,
} from 'lucide-react';
import type {
  LogAktivitasItem,
  LogAktivitasSummary,
} from '@/services/log.service';

interface LogAktivitasClientProps {
  logs: LogAktivitasItem[];
  summary: LogAktivitasSummary;
}

type KategoriFilter = 'all' | 'kegiatan' | 'dokumentasi' | 'pengguna';

export default function LogAktivitasClient({
  logs,
  summary,
}: LogAktivitasClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState<KategoriFilter>('all');

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return logs.filter((item) => {
      const matchesSearch =
        !q ||
        item.aktivitas.toLowerCase().includes(q) ||
        (item.keterangan ?? '').toLowerCase().includes(q) ||
        item.user_nama.toLowerCase().includes(q) ||
        (item.user_username ?? '').toLowerCase().includes(q);

      const act = item.aktivitas.toLowerCase();
      const matchesKategori =
        kategoriFilter === 'all' ||
        (kategoriFilter === 'kegiatan' && act.includes('kegiatan')) ||
        (kategoriFilter === 'dokumentasi' && act.includes('dokumentasi')) ||
        (kategoriFilter === 'pengguna' &&
          (act.includes('pengguna') ||
            act.includes('password') ||
            act.includes('profil')));

      return matchesSearch && matchesKategori;
    });
  }, [logs, searchQuery, kategoriFilter]);

  function getBadgeStyle(aktivitas: string) {
    const lower = aktivitas.toLowerCase();
    if (lower.includes('hapus')) {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    if (lower.includes('tambah') || lower.includes('unggah') || lower.includes('buat')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (lower.includes('ubah') || lower.includes('edit') || lower.includes('reset')) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return 'bg-blue-50 text-blue-700 border-blue-200';
  }

  function formatWaktu(iso: string) {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(iso));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Log Aktivitas Sistem
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Riwayat jejak audit perubahan data kegiatan, arsip dokumentasi, dan manajemen akun.
        </p>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Log Tercatat</span>
            <Activity className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{summary.total}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Modul Kegiatan</span>
            <Calendar className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{summary.kegiatan}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Modul Dokumentasi</span>
            <ImageIcon className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{summary.dokumentasi}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Akun & Keamanan</span>
            <Users className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{summary.pengguna}</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari aktivitas, keterangan, atau nama pengguna..."
            className="w-full rounded-xl border border-slate-300 py-2 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <select
          value={kategoriFilter}
          onChange={(e) => setKategoriFilter(e.target.value as KategoriFilter)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="all">Semua Kategori</option>
          <option value="kegiatan">Kegiatan</option>
          <option value="dokumentasi">Dokumentasi</option>
          <option value="pengguna">Pengguna & Akun</option>
        </select>
      </div>

      {/* Tabel Riwayat */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <th className="px-5 py-3.5">Waktu</th>
                <th className="px-5 py-3.5">Pelaksana</th>
                <th className="px-5 py-3.5">Aktivitas</th>
                <th className="px-5 py-3.5">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    Belum ada catatan aktivitas yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="transition hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                      <div className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>{formatWaktu(log.created_at)}</span>
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">
                        {log.user_nama}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        {log.user_username && <span>@{log.user_username}</span>}
                        {log.user_role === 'admin' && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-indigo-50 px-1.5 py-0.2 text-[10px] font-semibold text-indigo-700">
                            <Shield className="h-2.5 w-2.5" />
                            Admin
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-semibold ${getBadgeStyle(
                          log.aktivitas
                        )}`}
                      >
                        {log.aktivitas}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-sm text-slate-600">
                      {log.keterangan ?? '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}