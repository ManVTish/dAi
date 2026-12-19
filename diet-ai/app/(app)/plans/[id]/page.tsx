'use client';
import { useEffect, useState, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { FormulaOutput } from '@/lib/formulaEngine';

interface PlanDoc {
  name: string;
  userName?: string;
  goal: string;
  planContent: string;
  formulaOutput: FormulaOutput;
  planDuration: string;
  foodType: string;
  createdAt: Date;
}

function inline(text: string) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em class="text-gray-300 not-italic font-medium">$1</em>');
}

function renderPlan(md: string) {
  return md.split('\n').map(line => {
    if (line.startsWith('## '))  return `<h2 class="text-green-400 font-bold text-base mt-6 mb-2">${inline(line.slice(3))}</h2>`;
    if (line.startsWith('### ')) return `<h3 class="text-white font-semibold text-sm mt-4 mb-1">${inline(line.slice(4))}</h3>`;
    if (line.startsWith('- '))  return `<p class="text-gray-400 text-sm pl-3 leading-relaxed">• ${inline(line.slice(2))}</p>`;
    if (line.startsWith('* '))  return `<p class="text-gray-400 text-sm pl-3 leading-relaxed">• ${inline(line.slice(2))}</p>`;
    if (line.trim() === '---')  return '<hr class="border-gray-800 my-4" />';
    if (line.trim() === '')     return '<div class="h-1"></div>';
    return `<p class="text-gray-300 text-sm leading-relaxed">${inline(line)}</p>`;
  }).join('');
}

export default function PlanDetailPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center"><div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" /></div>}><PlanDetailContent /></Suspense>;
}

function PlanDetailContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [plan, setPlan] = useState<PlanDoc | null>(null);
  const [fetching, setFetching] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user || !id) return;
    const load = async () => {
      const snap = await getDoc(doc(db, 'dietPlans', id));
      if (!snap.exists() || snap.data().userId !== user.uid) {
        setNotFound(true);
      } else {
        const d = snap.data();
        setPlan({
          name: d.name,
          goal: d.goal,
          planContent: d.planContent,
          formulaOutput: d.formulaOutput,
          planDuration: d.planDuration,
          foodType: d.foodType,
          createdAt: d.createdAt?.toDate() ?? new Date(),
        });
      }
      setFetching(false);
    };
    load();
  }, [user, id]);

  const handleDownload = async () => {
    const { generateImage } = await import('@/lib/imageGenerator');
    await generateImage('plan-printable', `dietai-plan-${id}`, {
      planName: plan!.name,
      userName: plan!.userName,
      goal: plan!.goal,
      calorieTarget: plan!.formulaOutput.calorieTarget,
      macros: plan!.formulaOutput.macros,
      planContent: plan!.planContent,
    });
  };

  if (loading || fetching) return (
    <div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return null;

  if (notFound) return (
    <div className="min-h-screen bg-[#0D0D0F]">
      <Navbar />
      <main className="max-w-lg mx-auto px-6 py-16 text-center">
        <p className="text-gray-400 mb-4">Plan not found.</p>
        <Link href="/plans" className="text-green-400 hover:text-green-300">← Back to Plans</Link>
      </main>
    </div>
  );

  const f = plan!.formulaOutput;

  return (
    <div className="min-h-screen bg-[#0D0D0F]">
      <Navbar />
      <main className="max-w-2xl mx-auto px-6 py-10">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/plans" className="text-gray-500 hover:text-gray-300 transition-colors text-sm">← Plans</Link>
          <span className="text-gray-700">/</span>
          <h1 className="text-white font-semibold truncate">{plan!.name}</h1>
        </div>

        {/* Formula summary */}
        <div className="bg-[#1A1A1F] border border-gray-800 rounded-xl p-4 mb-6 grid grid-cols-4 gap-3 text-center">
          {[
            { label: 'Daily kcal', value: f.calorieTarget.toLocaleString() },
            { label: 'Protein', value: `${f.macros.proteinG}g` },
            { label: 'Carbs', value: `${f.macros.carbsG}g` },
            { label: 'Fat', value: `${f.macros.fatG}g` },
          ].map(item => (
            <div key={item.label}>
              <div className="text-green-400 font-bold text-sm">{item.value}</div>
              <div className="text-gray-500 text-xs mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Plan content */}
        <div
          id="plan-printable"
          className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-6 mb-6"
          dangerouslySetInnerHTML={{ __html: renderPlan(plan!.planContent) }}
        />

        <div className="flex gap-3">
          <button
            onClick={handleDownload}
            className="flex-1 bg-[#1A1A1F] border border-gray-700 hover:border-gray-500 text-gray-200 font-medium py-3 rounded-xl transition-colors text-sm"
          >
            ⬇ Download Plan
          </button>
          <Link
            href="/generate"
            className="flex-1 bg-green-500 hover:bg-green-400 text-black font-semibold py-3 rounded-xl transition-colors text-sm text-center"
          >
            + New Plan
          </Link>
        </div>
      </main>
    </div>
  );
}
