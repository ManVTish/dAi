'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/ui/Navbar';
import StepIndicator from '@/components/generate/StepIndicator';
import BodyStatsForm, { BodyStats } from '@/components/generate/BodyStatsForm';
import GoalForm, { GoalData } from '@/components/generate/GoalForm';
import PreferencesForm, { PrefsData } from '@/components/generate/PreferencesForm';
import PlanOutput from '@/components/plan/PlanOutput';
import { runFormula, FormulaOutput } from '@/lib/formulaEngine';
import { generateDietPlan } from '@/lib/aiService';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const STEP_LABELS = ['Body Stats', 'Goal', 'Preferences'];

const defaultStats: BodyStats = { name: '', weightKg: '', heightCm: '', age: '', sex: '', activityLevel: '' };
const defaultGoal: GoalData = { goal: '', targetPeriodWeeks: '', targetWeightKg: '' };
const defaultPrefs: PrefsData = { foodType: '', mealsPerDay: 0, planDuration: '', allergies: '', remarks: '' };

export default function GeneratePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [stats, setStats] = useState<BodyStats>(defaultStats);
  const [goal, setGoal] = useState<GoalData>(defaultGoal);
  const [prefs, setPrefs] = useState<PrefsData>(defaultPrefs);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [planContent, setPlanContent] = useState('');
  const [formula, setFormula] = useState<FormulaOutput | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    try {
      const f = runFormula({
        weightKg: Number(stats.weightKg),
        heightCm: Number(stats.heightCm),
        age: Number(stats.age),
        sex: stats.sex as 'male' | 'female',
        activityLevel: stats.activityLevel,
        goal: goal.goal,
        foodType: prefs.foodType,
      });
      setFormula(f);
      const plan = await generateDietPlan({
        goal: goal.goal,
        targetWeightKg: goal.targetWeightKg ? Number(goal.targetWeightKg) : undefined,
        currentWeightKg: Number(stats.weightKg),
        targetPeriodWeeks: Number(goal.targetPeriodWeeks),
        foodType: prefs.foodType,
        mealsPerDay: prefs.mealsPerDay,
        planDuration: prefs.planDuration,
        allergies: prefs.allergies,
        remarks: prefs.remarks,
        calorieTarget: f.calorieTarget,
        macros: f.macros,
      });
      setPlanContent(plan);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed — please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!user || !formula || !planContent) return;
    setSaving(true);
    try {
      const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      await addDoc(collection(db, 'dietPlans'), {
        userId: user.uid,
        createdAt: serverTimestamp(),
        userName: stats.name.trim(),
        name: `Plan · ${goal.goal.charAt(0).toUpperCase() + goal.goal.slice(1)} · ${dateStr}`,
        goal: goal.goal,
        targetWeightKg: goal.targetWeightKg ? Number(goal.targetWeightKg) : null,
        targetPeriodWeeks: Number(goal.targetPeriodWeeks),
        startWeightKg: Number(stats.weightKg),
        foodType: prefs.foodType,
        mealsPerDay: prefs.mealsPerDay,
        planDuration: prefs.planDuration,
        allergies: prefs.allergies,
        remarks: prefs.remarks,
        formulaOutput: formula,
        heightCm: Number(stats.heightCm),
        planContent,
      });
      router.push('/plans');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Save failed:', err);
      setError(`Save failed: ${msg.includes('permission') || msg.includes('PERMISSION') ? 'Firestore permission denied — set your database to test mode in Firebase Console → Firestore → Rules, or deploy firestore.rules.' : msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async () => {
    const { generateImage } = await import('@/lib/imageGenerator');
    await generateImage('plan-printable', `dietai-plan-${Date.now()}`, {
      planName: `${goal.goal.charAt(0).toUpperCase() + goal.goal.slice(1)} Plan · ${new Date().toLocaleDateString()}`,
      userName: stats.name.trim() || undefined,
      goal: goal.goal,
      calorieTarget: formula?.calorieTarget,
      macros: formula?.macros,
      planContent,
    });
  };

  if (loading) return (
    <div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0D0D0F]">
      <Navbar />
      <main className="max-w-lg mx-auto px-6 py-10">
        {step <= 3 && (
          <>
            <h1 className="text-xl font-bold text-white mb-6">
              {step === 1 ? 'Your Body Stats' : step === 2 ? 'Your Goal' : 'Food Preferences'}
            </h1>
            <StepIndicator current={step} total={3} labels={STEP_LABELS} />
          </>
        )}
        {step === 4 && <h1 className="text-xl font-bold text-white mb-6">Your Personalised Plan</h1>}

        {step === 1 && <BodyStatsForm data={stats} onChange={setStats} onNext={() => setStep(2)} />}
        {step === 2 && <GoalForm data={goal} onChange={setGoal} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
        {step === 3 && (
          <>
            <PreferencesForm
              data={prefs}
              onChange={setPrefs}
              onGenerate={handleGenerate}
              onBack={() => setStep(2)}
              loading={generating}
            />
            {error && <p className="text-red-400 text-sm mt-3">{error} <button onClick={handleGenerate} className="underline ml-1">Retry</button></p>}
          </>
        )}
        {step === 4 && formula && (
          <>
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <PlanOutput
              planContent={planContent}
              formula={formula}
              goal={goal.goal}
              onSave={handleSave}
              onDownload={handleDownload}
              onEdit={() => setStep(1)}
              onDiscard={() => router.push('/dashboard')}
              saving={saving}
            />
          </>
        )}
      </main>
    </div>
  );
}
