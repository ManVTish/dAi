'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';
import StatTiles from '@/components/progress/StatTiles';
import ProgressCharts from '@/components/progress/ProgressCharts';
import ShareCard from '@/components/progress/ShareCard';
import { useAuth } from '@/hooks/useAuth';
import { useProgress } from '@/hooks/useProgress';
import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';

interface ActivePlan {
  startWeightKg: number;
  targetWeightKg: number | null;
  goal: string;
  targetPeriodWeeks: number;
  heightCm: number;
  createdAt: Date;
}

export default function ProgressPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [plan, setPlan] = useState<ActivePlan | null>(null);
  const [planLoading, setPlanLoading] = useState(true);
  const [milestoneLevel, setMilestoneLevel] = useState<25 | 50 | 75 | null>(null);
  const [milestoneDismissed, setMilestoneDismissed] = useState(false);
  const [sharing, setSharing] = useState(false);

  const { entries, loading: entriesLoading } = useProgress(user?.uid);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  // Load latest plan for goal line + milestone check
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setPlanLoading(true);
      const q = query(collection(db, 'dietPlans'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const d = snap.docs[0].data();
        setPlan({
          startWeightKg: d.startWeightKg,
          targetWeightKg: d.targetWeightKg ?? null,
          goal: d.goal,
          targetPeriodWeeks: d.targetPeriodWeeks,
          heightCm: d.formulaOutput?.heightCm ?? 170,
          createdAt: d.createdAt?.toDate() ?? new Date(),
        });
      }
      setPlanLoading(false);
    };
    load();
  }, [user]);

  // Milestone check
  useEffect(() => {
    if (!plan || !plan.targetWeightKg || entries.length === 0) return;
    const latest = entries[entries.length - 1].weightKg;
    const totalDelta = Math.abs(plan.targetWeightKg - plan.startWeightKg);
    if (totalDelta === 0) return;
    const progress = Math.abs(latest - plan.startWeightKg) / totalDelta;
    if (progress >= 0.75) setMilestoneLevel(75);
    else if (progress >= 0.50) setMilestoneLevel(50);
    else if (progress >= 0.25) setMilestoneLevel(25);
  }, [entries, plan]);

  const handleShare = async () => {
    setSharing(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const el = document.getElementById('share-card');
      if (!el) return;
      const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#0D0D0F', useCORS: true });
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], 'dietai-progress.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: 'My DietAI Progress' });
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url; a.download = 'dietai-progress.png'; a.click();
          URL.revokeObjectURL(url);
          alert('Image saved — share it from your Downloads folder.');
        }
        setSharing(false);
      }, 'image/png');
    } catch (err) {
      console.error('Share failed:', err);
      alert('Share failed — try again.');
      setSharing(false);
    }
  };

  const isLoading = loading || entriesLoading || planLoading;

  if (isLoading) return (
    <div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return null;

  const latestEntry = entries.length > 0 ? entries[entries.length - 1] : null;
  const targetDate = plan ? new Date(plan.createdAt.getTime() + plan.targetPeriodWeeks * 7 * 86400000) : null;

  const goalLine = plan?.targetWeightKg && targetDate ? {
    startWeight: plan.startWeightKg,
    targetWeight: plan.targetWeightKg,
    startDate: plan.createdAt,
    targetDate,
  } : null;

  return (
    <div className="min-h-screen bg-[#0D0D0F]">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Progress</h1>
          <div className="flex gap-2">
            {entries.length > 0 && (
              <button onClick={handleShare} disabled={sharing}
                className="bg-[#1A1A1F] border border-gray-700 hover:border-gray-500 text-gray-200 font-medium px-4 py-2 rounded-xl text-sm transition-colors disabled:opacity-50">
                {sharing ? '…' : '↗ Share'}
              </button>
            )}
            <Link href="/progress/log" className="bg-green-500 hover:bg-green-400 text-black font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
              + Log Entry
            </Link>
          </div>
        </div>

        {/* Milestone banner */}
        {milestoneLevel && !milestoneDismissed && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 mb-6 flex items-start justify-between gap-3">
            <div>
              <p className="text-green-400 font-semibold">🎉 {milestoneLevel}% of your goal reached!</p>
              <p className="text-gray-400 text-sm mt-0.5">Your body has changed — your calorie needs have too.</p>
              <Link href="/generate" className="inline-block mt-2 text-green-400 hover:text-green-300 text-sm font-medium underline">
                Update your diet plan with new stats →
              </Link>
            </div>
            <button onClick={() => setMilestoneDismissed(true)} className="text-gray-500 hover:text-gray-300 shrink-0">✕</button>
          </div>
        )}

        {entries.length === 0 ? (
          <div className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-10 text-center">
            <div className="text-4xl mb-3">📈</div>
            <h3 className="text-white font-semibold mb-2">Start tracking your progress</h3>
            <p className="text-gray-500 text-sm mb-5">Log your weight, waist, and adherence to see your charts update.</p>
            <Link href="/progress/log" className="inline-block bg-green-500 hover:bg-green-400 text-black font-semibold px-6 py-2.5 rounded-xl text-sm">
              Log first entry →
            </Link>
          </div>
        ) : (
          <>
            <StatTiles
              currentWeight={latestEntry?.weightKg ?? null}
              startWeight={plan?.startWeightKg ?? null}
              targetWeight={plan?.targetWeightKg ?? null}
              goal={plan?.goal ?? ''}
              targetDate={targetDate}
            />
            <ProgressCharts entries={entries} goalLine={goalLine} />
          </>
        )}
      </main>

      {/* Off-screen share card — captured by html2canvas */}
      <ShareCard
        entries={entries}
        startWeight={plan?.startWeightKg ?? null}
        targetWeight={plan?.targetWeightKg ?? null}
        goal={plan?.goal ?? ''}
        planStartDate={plan?.createdAt ?? null}
      />
    </div>
  );
}
