'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';

export default function Navbar() {
  const { user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  if (!user) return null;

  return (
    <nav className="bg-[#1A1A1F] border-b border-gray-800 px-6 py-3 flex items-center justify-between">
      <Link href="/dashboard" className="text-green-400 font-bold text-lg tracking-tight">
        DietAI
      </Link>
      <div className="flex items-center gap-6 text-sm">
        <Link href="/dashboard" className="text-gray-400 hover:text-white transition-colors">Dashboard</Link>
        <Link href="/plans" className="text-gray-400 hover:text-white transition-colors">Plans</Link>
        <Link href="/progress" className="text-gray-400 hover:text-white transition-colors">Progress</Link>
        <button
          onClick={handleLogout}
          className="text-gray-500 hover:text-red-400 transition-colors"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
