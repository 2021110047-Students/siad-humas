'use client';

import { useState } from 'react';
import { Menu, ShieldCheck } from 'lucide-react';
import { AdminSidebar } from './AdminSidebar';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

interface AdminShellProps {
  adminNama: string;
  adminEmail: string;
  namaInstansi: string;
  children: React.ReactNode;
}

export function AdminShell({
  adminNama,
  adminEmail,
  namaInstansi,
  children,
}: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <AdminSidebar
        namaInstansi={namaInstansi}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Panel Administrasi
              </span>
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {namaInstansi}
              </h2>
            </div>
          </div>

          {/* Toggle Tema & Info Profil Admin */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {adminNama}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {adminEmail}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </div>
        </header>

        {/* Area Konten Utama */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}