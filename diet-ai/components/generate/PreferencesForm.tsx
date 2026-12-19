'use client';

export interface PrefsData {
  foodType: string;
  mealsPerDay: 2 | 3 | 0;
  planDuration: string;
  allergies: string;
  remarks: string;
}

interface Props {
  data: PrefsData;
  onChange: (data: PrefsData) => void;
  onGenerate: () => void;
  onBack: () => void;
  loading: boolean;
}

const FOOD_TYPES = [
  { value: 'veg', label: '🥗 Vegetarian' },
  { value: 'non-veg', label: '🍗 Non-Vegetarian' },
  { value: 'vegan', label: '🌱 Vegan' },
  { value: 'eggetarian', label: '🥚 Eggetarian' },
];

const DURATIONS = [
  { value: 'daily', label: '1 Day' },
  { value: 'weekly', label: '7 Days' },
  { value: 'monthly', label: '30 Days' },
];

export default function PreferencesForm({ data, onChange, onGenerate, onBack, loading }: Props) {
  const valid = data.foodType && data.mealsPerDay && data.planDuration;

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Food Type</label>
        <div className="grid grid-cols-2 gap-2">
          {FOOD_TYPES.map(f => (
            <button
              key={f.value}
              type="button"
              onClick={() => onChange({ ...data, foodType: f.value })}
              className={`py-2.5 px-3 rounded-xl border text-sm font-medium transition-colors text-left
                ${data.foodType === f.value ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-gray-700 text-gray-400 hover:border-gray-600'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Meals Per Day</label>
        <div className="grid grid-cols-2 gap-3">
          {([2, 3] as const).map(n => (
            <button
              key={n}
              type="button"
              onClick={() => onChange({ ...data, mealsPerDay: n })}
              className={`py-3 rounded-xl border font-medium transition-colors
                ${data.mealsPerDay === n ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-gray-700 text-gray-400 hover:border-gray-500'}`}
            >
              {n} Meals
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Plan Duration</label>
        <div className="grid grid-cols-3 gap-2">
          {DURATIONS.map(d => (
            <button
              key={d.value}
              type="button"
              onClick={() => onChange({ ...data, planDuration: d.value })}
              className={`py-2.5 rounded-xl border text-sm font-medium transition-colors
                ${data.planDuration === d.value ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-gray-700 text-gray-400 hover:border-gray-500'}`}
            >
              {d.label}
            </button>
          ))}
        </div>
        {data.planDuration === 'monthly' && (
          <p className="text-yellow-500/80 text-xs mt-1.5">⚡ Monthly plans take longer to generate</p>
        )}
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">
          Allergies / Foods to Avoid <span className="text-gray-600 normal-case font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={data.allergies}
          onChange={e => onChange({ ...data, allergies: e.target.value })}
          placeholder="e.g. nuts, dairy, gluten"
          className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium uppercase tracking-wide">
          Additional Notes <span className="text-gray-600 normal-case font-normal">(optional)</span>
        </label>
        <textarea
          value={data.remarks}
          onChange={e => onChange({ ...data, remarks: e.target.value })}
          placeholder="e.g. I prefer Indian meals, no spicy food, I work night shifts…"
          rows={3}
          className="w-full bg-[#1A1A1F] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-500 transition-colors resize-none"
        />
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="flex-1 bg-[#1A1A1F] border border-gray-700 text-gray-300 font-semibold py-3 rounded-xl hover:border-gray-500 transition-colors">
          ← Back
        </button>
        <button
          onClick={onGenerate}
          disabled={!valid || loading}
          className="flex-1 bg-green-500 hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold py-3 rounded-xl transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" />
              Building your plan…
            </span>
          ) : (
            '✨ Generate Diet Plan'
          )}
        </button>
      </div>
    </div>
  );
}
