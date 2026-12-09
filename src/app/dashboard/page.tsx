import {
  ExternalLink,
  FolderArchive,
  Globe,
  LogOut,
  UserCheck,
} from 'lucide-react';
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

function normalizeExternalUrl(
  raw?: string | null,
  baseDomain?: string,
  keepAt = false
): string {
  const value = raw?.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('@') && baseDomain) {
    return `${baseDomain}/${keepAt ? value : value.slice(1)}`;
  }
  if (!value.includes('.') && baseDomain) {
    return `${baseDomain}/${keepAt ? `@${value}` : value}`;
  }
  return `https://${value}`;
}

export default async function UserDashboardPage() {
  const { email, profile } = await requireActiveUser();

  const [pengaturan, dashboardData, kegiatanList, dokumentasiList] =
    await Promise.all([
      getPengaturanInstansi(),
      getAdminDashboardData(),
      getAllKegiatan(),
      getAllDokumentasi(),
    ]);

  const pengaturanData = pengaturan as unknown as Record<
    string,
    string | null | undefined
  >;

  const sosialLinks = [
    {
      label: 'Website Resmi',
      href: normalizeExternalUrl(
        pengaturanData.website || pengaturanData.website_resmi
      ),
      icon: <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
    },
    {
      label: 'Instagram',
      href: normalizeExternalUrl(
        pengaturanData.instagram || pengaturanData.instagram_resmi,
        'https://instagram.com'
      ),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 text-pink-600 dark:text-pink-400"
          aria-hidden="true"
        >
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      ),
    },
    {
      label: 'Facebook',
      href: normalizeExternalUrl(
        pengaturanData.facebook || pengaturanData.facebook_resmi,
        'https://facebook.com'
      ),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 text-blue-700 dark:text-blue-400"
          aria-hidden="true"
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      ),
    },
    {
      label: 'YouTube',
      href: normalizeExternalUrl(
        pengaturanData.youtube || pengaturanData.youtube_resmi,
        'https://youtube.com',
        true
      ),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 text-red-600 dark:text-red-400"
          aria-hidden="true"
        >
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      ),
    },
    {
      label: 'TikTok',
      href: normalizeExternalUrl(
        pengaturanData.tiktok || pengaturanData.tiktok_resmi,
        'https://www.tiktok.com',
        true
      ),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 text-slate-900 dark:text-slate-100"
          aria-hidden="true"
        >
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      ),
    },
    {
      label: 'Threads',
      href: normalizeExternalUrl(
        pengaturanData.threads || pengaturanData.threads_resmi,
        'https://www.threads.net',
        true
      ),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 text-slate-900 dark:text-slate-100"
          aria-hidden="true"
        >
          <path d="M19 12a7 7 0 1 0-7 7c3.87 0 6.5-2.1 6.5-5.2 0-2.5-1.7-4.1-4.1-4.1-2.1 0-3.6 1.3-3.6 3.1 0 1.6 1.2 2.7 2.8 2.7 1.5 0 2.5-.9 2.6-2.3V9.5" />
        </svg>
      ),
    },
  ].filter((item) => item.href !== '');

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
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
                  {profile.role === 'admin' ? 'Admin Humas' : 'Staff'}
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
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <StaffDashboardClient
          stats={{
            totalKegiatan: dashboardData.stats.totalKegiatan,
            totalFoto: dashboardData.stats.totalFoto,
            totalVideo: dashboardData.stats.totalVideo,
          }}
          kegiatanList={kegiatanList}
          dokumentasiList={dokumentasiList}
        />
      </main>

      {/* Footer Identitas & Kanal Resmi Humas */}
      <footer className="mt-10 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            {/* Logo & Nama Instansi */}
            <div className="flex items-center gap-3.5">
              {pengaturan.logo ? (
                <img
                  src={pengaturan.logo}
                  alt={`Logo ${pengaturan.nama_instansi}`}
                  className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1.5 dark:border-slate-700"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white">
                  <FolderArchive className="h-5 w-5" />
                </div>
              )}
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {pengaturan.nama_instansi}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  SIAD Humas — Sistem Informasi Arsip Digital Kehumasan
                </p>
              </div>
            </div>

            {/* Tautan Website & Media Sosial Resmi */}
            <div className="flex flex-wrap items-center gap-2">
              {sosialLinks.length > 0 ? (
                sosialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-blue-500/50 dark:hover:bg-slate-800 dark:hover:text-blue-300"
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                ))
              ) : (
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  Kanal resmi instansi dapat diatur melalui menu Pengaturan
                  Instansi.
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-400 sm:text-left dark:border-slate-800 dark:text-slate-500">
            © {new Date().getFullYear()} {pengaturan.nama_instansi}. Hak Cipta
            Dilindungi.
          </div>
        </div>
      </footer>
    </div>
  );
}