'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';
import PlanCard from '@/components/plan/PlanCard';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, getDocs, deleteDoc, doc } from 'firebase/firestore';

interface Plan {
  id: string;
  name: string;
  goal: string;
  planDuration: string;
  createdAt: Date;
}

export default function PlansPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setFetching(true);
      try {
        const q = query(
          collection(db, 'dietPlans'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setPlans(snap.docs.map(d => ({
          id: d.id,
          name: d.data().name,
          goal: d.data().goal,
          planDuration: d.data().planDuration,
          createdAt: d.data().createdAt?.toDate() ?? new Date(),
        })));
      } finally {
        setFetching(false);
      }
    };
    load();
  }, [user]);

  const handleDelete = async (id: string) => {
    await deleteDoc(doc(db, 'dietPlans', id));
    setPlans(prev => prev.filter(p => p.id !== id));
  };

  if (loading || fetching) return (
    <div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0D0D0F]">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">My Plans</h1>
          <Link
            href="/generate"
            className="bg-green-500 hover:bg-green-400 text-black font-semibold px-4 py-2 rounded-xl text-sm transition-colors"
          >
            + New Plan
          </Link>
        </div>

        {plans.length === 0 ? (
          <div className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-8 text-center">
            <div className="text-4xl mb-3">📋</div>
            <h3 className="text-white font-semibold mb-2">No plans saved yet</h3>
            <p className="text-gray-500 text-sm mb-5">Generate your first personalised diet plan to get started.</p>
            <Link href="/generate" className="inline-block bg-green-500 hover:bg-green-400 text-black font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors">
              Generate my plan →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {plans.map(p => (
              <PlanCard key={p.id} {...p} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
