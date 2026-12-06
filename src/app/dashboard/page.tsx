import { FolderArchive, LogOut, UserCheck } from 'lucide-react';
import { requireActiveUser } from '@/lib/auth';
import { logoutAction } from '@/app/login/actions';
import { getPengaturanInstansi } from '@/services/pengaturan.service';
import { getAdminDashboardData } from '@/services/dashboard.service';
import { getAllKegiatan } from '@/services/kegiatan.service';
import { getAllDokumentasi } from '@/services/dokumentasi.service';
import StaffDashboardClient from '@/components/dashboard/StaffDashboardClient';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

export const metadata = {
  title: 'Portal Arsip Staff — SIAD Humas',
};

export default async function UserDashboardPage() {
  const { email, profile } = await requireActiveUser();

  const [pengaturan, dashboardData, kegiatanList, dokumentasiList] =
    await Promise.all([
      getPengaturanInstansi(),
      getAdminDashboardData(),
      getAllKegiatan(),
      getAllDokumentasi(),
    ]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Topbar Portal Staff */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {pengaturan.logo ? (
              <img
                src={pengaturan.logo}
                alt="Logo Instansi"
                className="h-9 w-9 rounded-xl border border-slate-200 bg-white object-contain p-1 dark:border-slate-700"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-white">
                <FolderArchive className="h-5 w-5" />
              </div>
            )}
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
                SIAD Humas
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pengaturan.nama_instansi}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <div className="hidden text-right sm:block">
              <div className="flex items-center justify-end gap-1.5">
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  {profile.role === 'admin' ? 'Admin Humas' : 'Staff Humas'}
                </span>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {profile.nama}
                </p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {email}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 sm:hidden dark:bg-slate-800 dark:text-slate-200">
              <UserCheck className="h-4 w-4" />
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Konten Portal Staff */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <StaffDashboardClient
          profile={{
            id: profile.id,
            nama: profile.nama,
            username: profile.username ?? '',
            email,
          }}
          stats={{
            totalKegiatan: dashboardData.stats.totalKegiatan,
            totalFoto: dashboardData.stats.totalFoto,
            totalVideo: dashboardData.stats.totalVideo,
          }}
          kegiatanList={kegiatanList}
          dokumentasiList={dokumentasiList}
        />
      </main>
    </div>
  );
}