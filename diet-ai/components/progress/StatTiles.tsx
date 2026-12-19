'use client';

interface StatTilesProps {
  currentWeight: number | null;
  startWeight: number | null;
  targetWeight: number | null;
  goal: string;
  targetDate: Date | null;
}

export default function StatTiles({ currentWeight, startWeight, targetWeight, goal, targetDate }: StatTilesProps) {
  const change = currentWeight && startWeight ? +(currentWeight - startWeight).toFixed(1) : null;
  const daysLeft = targetDate ? Math.max(0, Math.ceil((targetDate.getTime() - Date.now()) / 86400000)) : null;

  const changeLabel = change === null ? '—'
    : change > 0 ? `+${change} kg`
    : `${change} kg`;

  const changeColor = change === null ? 'text-gray-400'
    : goal === 'lose' ? (change < 0 ? 'text-green-400' : 'text-orange-400')
    : goal === 'gain' ? (change > 0 ? 'text-green-400' : 'text-orange-400')
    : 'text-gray-200';

  const tiles = [
    { label: 'Current Weight', value: currentWeight ? `${currentWeight} kg` : '—', color: 'text-white' },
    { label: 'Starting Weight', value: startWeight ? `${startWeight} kg` : '—', color: 'text-gray-300' },
    { label: 'Change', value: changeLabel, color: changeColor },
    { label: 'Days Left', value: daysLeft !== null ? `${daysLeft}` : '—', color: 'text-gray-300' },
  ];

  if (targetWeight) {
    const remaining = currentWeight ? Math.abs(targetWeight - currentWeight).toFixed(1) : null;
    tiles.push({ label: 'To Goal', value: remaining ? `${remaining} kg` : '—', color: 'text-gray-300' });
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
      {tiles.slice(0, 4).map(t => (
        <div key={t.label} className="bg-[#1A1A1F] border border-gray-800 rounded-xl p-4 text-center">
          <div className={`text-xl font-bold ${t.color}`}>{t.value}</div>
          <div className="text-gray-500 text-xs mt-1">{t.label}</div>
        </div>
      ))}
    </div>
  );
}
