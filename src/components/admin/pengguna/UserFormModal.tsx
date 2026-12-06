'use client';

import { useState, useTransition } from 'react';
import { X, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import type { PenggunaItem } from '@/services/pengguna.service';
import {
  createUserAction,
  updateUserAction,
} from '@/app/admin/pengguna/actions';

interface UserFormModalProps {
  mode: 'create' | 'edit';
  initialUser?: PenggunaItem | null;
  currentUserId: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export default function UserFormModal({
  mode,
  initialUser,
  currentUserId,
  onClose,
  onSuccess,
}: UserFormModalProps) {
  const [nama, setNama] = useState(initialUser?.nama ?? '');
  const [username, setUsername] = useState(initialUser?.username ?? '');
  const [email, setEmail] = useState(
    initialUser?.email && initialUser.email !== '-' ? initialUser.email : ''
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'admin' | 'staff'>(
    initialUser?.role === 'admin' ? 'admin' : 'staff'
  );
  const [status, setStatus] = useState<'aktif' | 'nonaktif'>(
    initialUser?.status === 'nonaktif' ? 'nonaktif' : 'aktif'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isEditingSelf = mode === 'edit' && initialUser?.id === currentUserId;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    startTransition(async () => {
      if (mode === 'create') {
        const res = await createUserAction({
          nama,
          username,
          email,
          password,
          role,
          status,
        });
        if (!res.success) {
          setErrorMsg(res.message);
          return;
        }
        onSuccess(res.message);
      } else if (initialUser) {
        const res = await updateUserAction({
          id: initialUser.id,
          nama,
          username,
          email,
          role,
          status,
        });
        if (!res.success) {
          setErrorMsg(res.message);
          return;
        }
        onSuccess(res.message);
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {mode === 'create' ? 'Tambah Pengguna Baru' : 'Edit Data Pengguna'}
            </h2>
            <p className="text-xs text-slate-500">
              {mode === 'create'
                ? 'Buat akun internal baru untuk Admin atau Staff Humas.'
                : 'Perbarui informasi akun, hak akses, atau status aktif.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Budi Santoso, S.I.Kom"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))
                }
                placeholder="budisantoso"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Huruf kecil, angka, titik, atau underscore.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Alamat Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="budi@humas.go.id"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          {mode === 'create' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password Sementara <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Role / Hak Akses
              </label>
              <select
                value={role}
                disabled={isEditingSelf}
                onChange={(e) => setRole(e.target.value as 'admin' | 'staff')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value="staff">Staff Humas</option>
                <option value="admin">Admin Humas</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Status Akun
              </label>
              <select
                value={status}
                disabled={isEditingSelf}
                onChange={(e) =>
                  setStatus(e.target.value as 'aktif' | 'nonaktif')
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif (Blokir Login)</option>
              </select>
            </div>
          </div>

          {isEditingSelf && (
            <p className="text-[11px] text-amber-700">
              Role dan status akun Anda sendiri dikunci untuk mencegah terkuncinya akses administrator.
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {mode === 'create' ? 'Simpan Pengguna' : 'Simpan Perubahan'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}