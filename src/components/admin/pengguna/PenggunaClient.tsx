'use client';

import { useMemo, useState, useTransition } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Shield,
  UserCheck,
  UserX,
  Pencil,
  KeyRound,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type {
  PenggunaItem,
  PenggunaSummary,
} from '@/services/pengguna.service';
import {
  deleteUserAction,
  toggleUserStatusAction,
} from '@/app/admin/pengguna/actions';
import UserFormModal from './UserFormModal';
import ResetPasswordModal from './ResetPasswordModal';

interface PenggunaClientProps {
  users: PenggunaItem[];
  summary: PenggunaSummary;
  currentUserId: string;
}

export default function PenggunaClient({
  users,
  summary,
  currentUserId,
}: PenggunaClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'staff'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'aktif' | 'nonaktif'>('all');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<PenggunaItem | null>(null);
  const [resettingUser, setResettingUser] = useState<PenggunaItem | null>(null);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<PenggunaItem | null>(null);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !q ||
        u.nama.toLowerCase().includes(q) ||
        (u.username ?? '').toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);

      const matchesRole =
        roleFilter === 'all' ||
        (roleFilter === 'admin' ? u.role === 'admin' : u.role !== 'admin');

      const matchesStatus =
        statusFilter === 'all' || u.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  function handleToggleStatus(user: PenggunaItem) {
    const nextStatus = user.status === 'aktif' ? 'nonaktif' : 'aktif';
    setFeedback(null);
    setProcessingId(user.id);

    startTransition(async () => {
      const res = await toggleUserStatusAction(user.id, nextStatus);
      setProcessingId(null);
      setFeedback({
        type: res.success ? 'success' : 'error',
        message: res.message,
      });
    });
  }

  function handleConfirmDelete() {
    if (!confirmDeleteUser) return;
    const targetId = confirmDeleteUser.id;
    setFeedback(null);
    setProcessingId(targetId);

    startTransition(async () => {
      const res = await deleteUserAction(targetId);
      setProcessingId(null);
      setConfirmDeleteUser(null);
      setFeedback({
        type: res.success ? 'success' : 'error',
        message: res.message,
      });
    });
  }

  function formatTanggal(iso: string | null) {
    if (!iso) return 'Belum pernah login';
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Manajemen Pengguna
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola akun Admin dan Staff Humas, hak akses sistem, serta status aktif pengguna.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
        >
          <UserPlus className="h-4 w-4" />
          <span>Tambah Pengguna</span>
        </button>
      </div>

      {/* Kartu Ringkasan */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Akun</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{summary.total}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Admin Humas</span>
            <Shield className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{summary.admin}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Akun Aktif</span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">{summary.aktif}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Nonaktif</span>
            <UserX className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-700">{summary.nonaktif}</p>
        </div>
      </div>

      {/* Notifikasi Aksi */}
      {feedback && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Filter & Pencarian */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, username, atau email..."
            className="w-full rounded-xl border border-slate-300 py-2 pr-3.5 pl-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as 'all' | 'admin' | 'staff')
            }
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">Semua Role</option>
            <option value="admin">Admin Humas</option>
            <option value="staff">Staff Humas</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'aktif' | 'nonaktif')
            }
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>
      </div>

      {/* Tabel Pengguna */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <th className="px-5 py-3.5">Pengguna</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Login Terakhir</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    Tidak ada akun pengguna yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isSelf = user.id === currentUserId;
                  const isRowBusy = isPending && processingId === user.id;

                  return (
                    <tr
                      key={user.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {user.nama}
                          </span>
                          {isSelf && (
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              Anda
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {user.username ? `@${user.username}` : 'Tanpa username'} •{' '}
                          {user.email}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {user.role === 'admin' ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                            <Shield className="h-3.5 w-3.5" />
                            Admin Humas
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                            Staff Humas
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {user.status === 'aktif' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                            Nonaktif
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatTanggal(user.last_sign_in_at)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title="Edit Pengguna"
                            disabled={isRowBusy}
                            onClick={() => {
                              setFeedback(null);
                              setEditingUser(user);
                            }}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            title="Reset Password"
                            disabled={isRowBusy}
                            onClick={() => {
                              setFeedback(null);
                              setResettingUser(user);
                            }}
                            className="rounded-lg border border-slate-200 p-2 text-amber-600 hover:bg-amber-50 disabled:opacity-40"
                          >
                            <KeyRound className="h-4 w-4" />
                          </button>

                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                title={
                                  user.status === 'aktif'
                                    ? 'Nonaktifkan Akun'
                                    : 'Aktifkan Akun'
                                }
                                disabled={isRowBusy}
                                onClick={() => handleToggleStatus(user)}
                                className={`rounded-lg border border-slate-200 p-2 disabled:opacity-40 ${
                                  user.status === 'aktif'
                                    ? 'text-rose-600 hover:bg-rose-50'
                                    : 'text-emerald-600 hover:bg-emerald-50'
                                }`}
                              >
                                {isRowBusy ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : user.status === 'aktif' ? (
                                  <UserX className="h-4 w-4" />
                                ) : (
                                  <UserCheck className="h-4 w-4" />
                                )}
                              </button>

                              <button
                                type="button"
                                title="Hapus Pengguna"
                                disabled={isRowBusy}
                                onClick={() => {
                                  setFeedback(null);
                                  setConfirmDeleteUser(user);
                                }}
                                className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Pengguna */}
      {isCreateOpen && (
        <UserFormModal
          mode="create"
          currentUserId={currentUserId}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={(msg) => {
            setIsCreateOpen(false);
            setFeedback({ type: 'success', message: msg });
          }}
        />
      )}

      {/* Modal Edit Pengguna */}
      {editingUser && (
        <UserFormModal
          mode="edit"
          initialUser={editingUser}
          currentUserId={currentUserId}
          onClose={() => setEditingUser(null)}
          onSuccess={(msg) => {
            setEditingUser(null);
            setFeedback({ type: 'success', message: msg });
          }}
        />
      )}

      {/* Modal Reset Password */}
      {resettingUser && (
        <ResetPasswordModal
          user={resettingUser}
          onClose={() => setResettingUser(null)}
          onSuccess={(msg) => {
            setResettingUser(null);
            setFeedback({ type: 'success', message: msg });
          }}
        />
      )}

      {/* Dialog Konfirmasi Hapus */}
      {confirmDeleteUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Hapus Akun Pengguna?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Anda akan menghapus akun{' '}
              <span className="font-semibold text-slate-900">
                {confirmDeleteUser.nama}
              </span>{' '}
              ({confirmDeleteUser.email}). Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setConfirmDeleteUser(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Ya, Hapus Akun</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}