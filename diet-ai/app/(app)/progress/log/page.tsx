'use client';
import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';
import LogEntryForm, { LogEntry } from '@/components/progress/LogEntryForm';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { calculateBMI } from '@/lib/formulaEngine';

function LogContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [heightCm, setHeightCm] = useState(170);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  // Load height from latest plan
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const q = query(collection(db, 'dietPlans'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const data = snap.docs[0].data();
        // Height is stored in formulaOutput or we can grab from stats — store it going forward
        if (data.heightCm) setHeightCm(data.heightCm);
      }
    };
    load();
  }, [user]);

  const handleSubmit = async (entry: LogEntry) => {
    if (!user) return;
    const bmi = calculateBMI(entry.weightKg, heightCm);
    await addDoc(collection(db, 'progressEntries'), {
      userId: user.uid,
      date: serverTimestamp(),
      weightKg: entry.weightKg,
      waistCm: entry.waistCm,
      bmi,
      adherenceDays: entry.adherenceDays,
      energyScore: entry.energyScore,
    });
    router.push('/progress');
  };

  if (loading) return <div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center"><div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0D0D0F]">
      <Navbar />
      <main className="max-w-lg mx-auto px-6 py-10">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/progress" className="text-gray-500 hover:text-gray-300 text-sm">← Progress</Link>
          <span className="text-gray-700">/</span>
          <h1 className="text-white font-semibold">Log Entry</h1>
        </div>
        <LogEntryForm heightCm={heightCm} onSubmit={handleSubmit} />
      </main>
    </div>
  );
}

export default function LogPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center"><div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" /></div>}><LogContent /></Suspense>;
}
