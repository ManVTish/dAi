'use client';

export interface GoalData {
  goal: 'lose' | 'gain' | 'maintain' | '';
  targetPeriodWeeks: string;
  targetWeightKg: string;
}

interface Props {
  data: GoalData;
  onChange: (data: GoalData) => void;
  onNext: () => void;
  onBack: () => void;
}

const GOALS = [
  { value: 'lose', label: '⬇ Lose Weight', desc: 'Caloric deficit' },
  { value: 'gain', label: '⬆ Gain Weight', desc: 'Caloric surplus' },
  { value: 'maintain', label: '⟳ Maintain', desc: 'Caloric balance' },
];

export default function GoalForm({ data, onChange, onNext, onBack }: Props) {
  const valid = data.goal && data.targetPeriodWeeks && Number(data.targetPeriodWeeks) >= 1;

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Your Goal</label>
        <div className="space-y-2">
          {GOALS.map(g => (
            <button
              key={g.value}
              type="button"
              onClick={() => onChange({ ...data, goal: g.value as GoalData['goal'] })}
              className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex justify-between items-center
                ${data.goal === g.value ? 'border-green-500 bg-green-500/10' : 'border-gray-700 hover:border-gray-600'}`}
            >
              <span className={data.goal === g.value ? 'text-green-400 font-medium' : 'text-gray-300'}>{g.label}</span>
              <span className="text-gray-500 text-xs">{g.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Target Period</label>
        <div className="relative">
          <input
            type="number"
            min={1}
            value={data.targetPeriodWeeks}
            onChange={e => onChange({ ...data, targetPeriodWeeks: e.target.value })}
            placeholder="12"
            className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">weeks</span>
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">
          Target Weight <span className="text-gray-600 normal-case font-normal">(optional)</span>
        </label>
        <div className="relative">
          <input
            type="number"
            value={data.targetWeightKg}
            onChange={e => onChange({ ...data, targetWeightKg: e.target.value })}
            placeholder="e.g. 70"
            className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">kg</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="flex-1 bg-[#1A1A1F] border border-gray-700 text-gray-300 font-semibold py-3 rounded-xl hover:border-gray-500 transition-colors">
          ← Back
        </button>
        <button
          onClick={onNext}
          disabled={!valid}
          className="flex-1 bg-green-500 hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold py-3 rounded-xl transition-colors"
        >
          Next: Preferences →
        </button>
      </div>
    </div>
  );
}
