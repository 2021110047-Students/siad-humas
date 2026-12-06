import type { Metadata } from 'next';
import { FolderArchive, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { LoginForm } from '@/components/auth/LoginForm';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

export const metadata: Metadata = {
  title: 'Login — SIAD Humas',
  description: 'Masuk ke Sistem Informasi Arsip Digital Humas',
};

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();

  const { data: pengaturan } = await supabase
    .from('pengaturan')
    .select('nama_instansi')
    .limit(1)
    .maybeSingle();

  const namaInstansi =
    pengaturan?.nama_instansi || 'Instansi Pemerintah';

  const initialError =
    resolvedParams.error === 'inactive'
      ? 'Akun Anda telah dinonaktifkan. Silakan hubungi Admin Humas.'
      : undefined;

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/60 to-slate-100 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="fixed top-4 right-4 z-30">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-md shadow-blue-700/20">
            <FolderArchive className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            SIAD Humas
          </h1>
          <p className="mt-1 text-sm font-medium text-blue-700 dark:text-blue-400">
            Sistem Informasi Arsip Digital Humas
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {namaInstansi}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Masuk ke Akun Anda
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Gunakan akun internal yang telah diberikan oleh Admin Humas.
            </p>
          </div>

          <LoginForm initialError={initialError} />

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span>Akses terbatas hanya untuk anggota internal instansi</span>
          </div>
        </div>
      </div>
    </main>
  );
}