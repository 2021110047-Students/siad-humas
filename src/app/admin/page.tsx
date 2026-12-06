import { LogOut, Shield } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { logoutAction } from '@/app/login/actions';

export default async function AdminDashboardPage() {
  const { email, profile } = await requireAdmin();

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                Role: Admin Humas
              </span>
              <h1 className="mt-1 text-xl font-bold text-slate-900">
                Selamat Datang, {profile.nama}
              </h1>
              <p className="text-xs text-slate-500">
                {email} {profile.username ? `(@${profile.username})` : ''}
              </p>
            </div>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar</span>
            </button>
          </form>
        </div>

        <p className="mt-6 text-sm text-slate-600">
          Autentikasi dan proteksi rute Admin berhasil diverifikasi. Layout
          lengkap Sidebar, Statistik, dan Aktivitas Terbaru akan dibangun
          pada <strong>Fase 5</strong>.
        </p>
      </div>
    </main>
  );
}