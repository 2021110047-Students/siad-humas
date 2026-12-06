'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  CalendarDays,
  FolderArchive,
  Images,
  LayoutDashboard,
  LogOut,
  Settings,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { logoutAction } from '@/app/login/actions';

interface AdminSidebarProps {
  namaInstansi: string;
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: 'Manajemen Kegiatan',
    href: '/admin/kegiatan',
    icon: CalendarDays,
    exact: false,
  },
  {
    label: 'Arsip Dokumentasi',
    href: '/admin/dokumentasi',
    icon: Images,
    exact: false,
  },
  {
    label: 'Manajemen Pengguna',
    href: '/admin/pengguna',
    icon: Users,
    exact: false,
  },
  {
    label: 'Log Aktivitas',
    href: '/admin/log-aktivitas',
    icon: Activity,
    exact: false,
  },
  {
    label: 'Profil Saya',
    href: '/admin/profil',
    icon: UserCircle2,
    exact: false,
  },
  {
    label: 'Pengaturan Instansi',
    href: '/admin/pengaturan',
    icon: Settings,
    exact: false,
  },
];

export function AdminSidebar({
  namaInstansi,
  isOpen,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const isActiveRoute = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Overlay gelap saat drawer mobile terbuka */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col overflow-hidden border-r border-slate-200 bg-white transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header Brand */}
        <div className="flex h-16 items-center justify-between gap-2 border-b border-slate-100 px-5">
          <Link
            href="/admin"
            onClick={onClose}
            className="flex min-w-0 flex-1 items-center gap-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white shadow-xs">
              <FolderArchive className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                SIAD Humas
              </p>
              <p className="truncate text-[11px] font-medium text-slate-500">
                {namaInstansi}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Daftar Menu Navigasi */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Menu Utama Admin
          </p>

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActiveRoute(item.href, item.exact);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-blue-50 text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    active ? 'text-blue-700' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Tombol Keluar di Bagian Bawah Sidebar */}
        <div className="border-t border-slate-100 p-3">
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut className="h-4.5 w-4.5 shrink-0" />
              <span>Keluar dari Sistem</span>
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}