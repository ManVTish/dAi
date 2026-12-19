'use client';
import { ProgressEntry } from '@/hooks/useProgress';

interface Props {
  entries: ProgressEntry[];
  startWeight: number | null;
  targetWeight: number | null;
  goal: string;
  planStartDate: Date | null;
}

// Minimal SVG line chart — no canvas dependency, captures cleanly with html2canvas
function MiniLineChart({ entries }: { entries: ProgressEntry[] }) {
  if (entries.length < 2) return null;
  const W = 280, H = 60, PAD = 8;
  const weights = entries.map(e => e.weightKg);
  const min = Math.min(...weights) - 1;
  const max = Math.max(...weights) + 1;
  const xs = entries.map((_, i) => PAD + (i / (entries.length - 1)) * (W - PAD * 2));
  const ys = weights.map(w => PAD + ((max - w) / (max - min)) * (H - PAD * 2));
  const d = xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${x} ${ys[i]}`).join(' ');
  const area = `${d} L ${xs[xs.length - 1]} ${H} L ${xs[0]} ${H} Z`;

  return (
    <svg width={W} height={H} className="w-full">
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22C55E" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#sg)" />
      <path d={d} fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={xs[xs.length - 1]} cy={ys[ys.length - 1]} r="3" fill="#22C55E" />
    </svg>
  );
}

export default function ShareCard({ entries, startWeight, targetWeight, goal, planStartDate }: Props) {
  const latest = entries.length > 0 ? entries[entries.length - 1] : null;
  const change = latest && startWeight ? +(latest.weightKg - startWeight).toFixed(1) : null;
  const daysIn = planStartDate ? Math.floor((Date.now() - planStartDate.getTime()) / 86400000) : null;

  const changeLabel = change === null ? '—'
    : change > 0 ? `+${change} kg`
    : `${change} kg`;

  const goalLabel: Record<string, string> = { lose: 'Weight Loss', gain: 'Weight Gain', maintain: 'Maintenance' };

  return (
    <div
      id="share-card"
      style={{ position: 'absolute', left: '-9999px', top: 0 }}
      className="w-80 bg-[#0D0D0F] rounded-2xl overflow-hidden border border-gray-800 p-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-green-400 font-bold text-lg">DietAI</span>
        <span className="text-xs text-gray-500 bg-[#1A1A1F] px-2 py-1 rounded-full">{goalLabel[goal] ?? goal}</span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-[#1A1A1F] rounded-xl p-3 text-center">
          <div className="text-white font-bold text-base">{latest?.weightKg ?? '—'}</div>
          <div className="text-gray-500 text-xs">kg now</div>
        </div>
        <div className="bg-[#1A1A1F] rounded-xl p-3 text-center">
          <div className={`font-bold text-base ${change !== null && ((goal === 'lose' && change < 0) || (goal === 'gain' && change > 0)) ? 'text-green-400' : 'text-gray-200'}`}>
            {changeLabel}
          </div>
          <div className="text-gray-500 text-xs">change</div>
        </div>
        <div className="bg-[#1A1A1F] rounded-xl p-3 text-center">
          <div className="text-white font-bold text-base">{latest?.bmi ?? '—'}</div>
          <div className="text-gray-500 text-xs">BMI</div>
        </div>
      </div>

      {/* Mini chart */}
      {entries.length >= 2 && (
        <div className="mb-4">
          <MiniLineChart entries={entries} />
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-600">
        <span>{daysIn !== null ? `Day ${daysIn} of plan` : ''}</span>
        <span>dietai.app</span>
      </div>
    </div>
  );
}
