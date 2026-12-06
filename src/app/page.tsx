import { redirect } from 'next/navigation';
import { getCurrentUserProfile } from '@/lib/auth';

export default async function HomePage() {
  const current = await getCurrentUserProfile();

  if (!current || current.profile.status !== 'aktif') {
    redirect('/login');
  }

  if (current.profile.role === 'admin') {
    redirect('/admin');
  }

  redirect('/dashboard');
}