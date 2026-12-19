'use client';
import { useState } from 'react';
import { calculateBMI } from '@/lib/formulaEngine';

export interface LogEntry {
  weightKg: number;
  waistCm: number;
  adherenceDays: number;
  energyScore: number | null;
}

interface Props {
  heightCm: number;
  onSubmit: (entry: LogEntry) => Promise<void>;
}

export default function LogEntryForm({ heightCm, onSubmit }: Props) {
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [adherence, setAdherence] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const bmiPreview = weight && heightCm ? calculateBMI(Number(weight), heightCm) : null;
  const valid = weight && waist && adherence !== null &&
    Number(weight) > 0 && Number(waist) > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setSaving(true);
    setError('');
    try {
      await onSubmit({
        weightKg: Number(weight),
        waistCm: Number(waist),
        adherenceDays: adherence!,
        energyScore: energy,
      });
    } catch {
      setError('Failed to save entry. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Weight</label>
          <div className="relative">
            <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="75" step="0.1"
              className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors" />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">kg</span>
          </div>
          {bmiPreview && <p className="text-xs text-gray-500 mt-1">BMI: <span className="text-green-400">{bmiPreview}</span></p>}
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Waist</label>
          <div className="relative">
            <input type="number" value={waist} onChange={e => setWaist(e.target.value)} placeholder="85" step="0.5"
              className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors" />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">cm</span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Days followed this week</label>
        <div className="flex gap-2">
          {[0,1,2,3,4,5,6,7].map(n => (
            <button key={n} type="button" onClick={() => setAdherence(n)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors
                ${adherence === n ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-gray-700 text-gray-500 hover:border-gray-500'}`}>
              {n}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">
          Energy / Wellness <span className="text-gray-600 normal-case font-normal">(optional, 1–5)</span>
        </label>
        <div className="flex gap-3">
          {[1,2,3,4,5].map(n => (
            <button key={n} type="button" onClick={() => setEnergy(energy === n ? null : n)}
              className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-colors
                ${energy === n ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-gray-700 text-gray-500 hover:border-gray-500'}`}>
              {n}
            </button>
          ))}
        </div>
        <p className="text-gray-600 text-xs mt-1">1 = exhausted, 5 = great</p>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button type="submit" disabled={!valid || saving}
        className="w-full bg-green-500 hover:bg-green-400 disabled:opacity-40 text-black font-semibold py-3 rounded-xl transition-colors">
        {saving ? 'Saving…' : 'Save Entry'}
      </button>
    </form>
  );
}
