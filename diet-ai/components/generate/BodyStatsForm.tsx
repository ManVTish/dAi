'use client';

export interface BodyStats {
  name: string;
  weightKg: string;
  heightCm: string;
  age: string;
  sex: 'male' | 'female' | '';
  activityLevel: string;
}

interface Props {
  data: BodyStats;
  onChange: (data: BodyStats) => void;
  onNext: () => void;
}

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise' },
  { value: 'light', label: 'Lightly active', desc: '1–3 days/week' },
  { value: 'moderate', label: 'Moderately active', desc: '3–5 days/week' },
  { value: 'active', label: 'Very active', desc: '6–7 days/week' },
];

export default function BodyStatsForm({ data, onChange, onNext }: Props) {
  const valid =
    data.name.trim() &&
    data.weightKg && data.heightCm && data.age && data.sex && data.activityLevel &&
    Number(data.weightKg) > 0 && Number(data.heightCm) > 0 && Number(data.age) > 0;

  const field = (label: string, key: keyof BodyStats, placeholder: string, unit?: string) => (
    <div>
      <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">{label}</label>
      <div className="relative">
        <input
          type="number"
          value={data[key]}
          onChange={e => onChange({ ...data, [key]: e.target.value })}
          placeholder={placeholder}
          className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors"
        />
        {unit && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">{unit}</span>}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Your Name</label>
        <input
          type="text"
          value={data.name}
          onChange={e => onChange({ ...data, name: e.target.value })}
          placeholder="e.g. Manish"
          className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {field('Weight', 'weightKg', '75', 'kg')}
        {field('Height', 'heightCm', '175', 'cm')}
      </div>
      {field('Age', 'age', '25', 'yrs')}

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Biological Sex</label>
        <div className="grid grid-cols-2 gap-3">
          {(['male', 'female'] as const).map(s => (
            <button
              key={s}
              type="button"
              onClick={() => onChange({ ...data, sex: s })}
              className={`py-3 rounded-xl border font-medium transition-colors capitalize
                ${data.sex === s ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-gray-700 text-gray-400 hover:border-gray-500'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Activity Level</label>
        <div className="space-y-2">
          {ACTIVITY_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange({ ...data, activityLevel: opt.value })}
              className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex justify-between items-center
                ${data.activityLevel === opt.value ? 'border-green-500 bg-green-500/10' : 'border-gray-700 hover:border-gray-600'}`}
            >
              <span className={data.activityLevel === opt.value ? 'text-green-400 font-medium' : 'text-gray-300'}>{opt.label}</span>
              <span className="text-gray-500 text-xs">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onNext}
        disabled={!valid}
        className="w-full bg-green-500 hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold py-3 rounded-xl transition-colors"
      >
        Next: Set Your Goal →
      </button>
    </div>
  );
}
