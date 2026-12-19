'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0D0D0F]">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">{user.phoneNumber}</p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <Link
            href="/generate"
            className="bg-green-500 hover:bg-green-400 text-black font-semibold rounded-xl p-5 transition-colors group"
          >
            <div className="text-2xl mb-2">🥗</div>
            <div className="font-bold">Generate Plan</div>
            <div className="text-xs text-black/60 mt-0.5">Create a new diet plan</div>
          </Link>
          <Link
            href="/plans"
            className="bg-[#1A1A1F] border border-gray-800 hover:border-gray-600 rounded-xl p-5 transition-colors"
          >
            <div className="text-2xl mb-2">📋</div>
            <div className="font-bold text-white">My Plans</div>
            <div className="text-xs text-gray-500 mt-0.5">View saved diet plans</div>
          </Link>
          <Link
            href="/progress"
            className="bg-[#1A1A1F] border border-gray-800 hover:border-gray-600 rounded-xl p-5 transition-colors"
          >
            <div className="text-2xl mb-2">📈</div>
            <div className="font-bold text-white">Progress</div>
            <div className="text-xs text-gray-500 mt-0.5">Track your journey</div>
          </Link>
        </div>

        {/* Empty state */}
        <div className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-8 text-center">
          <div className="text-4xl mb-3">🎯</div>
          <h3 className="text-white font-semibold mb-2">Start with your first diet plan</h3>
          <p className="text-gray-500 text-sm mb-5">Enter your stats and goals — we'll build a plan that fits your body and your life.</p>
          <Link
            href="/generate"
            className="inline-block bg-green-500 hover:bg-green-400 text-black font-semibold px-6 py-2.5 rounded-xl transition-colors text-sm"
          >
            Generate my plan →
          </Link>
        </div>
      </main>
    </div>
  );
}
