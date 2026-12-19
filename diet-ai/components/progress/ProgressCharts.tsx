'use client';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { ProgressEntry } from '@/hooks/useProgress';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

const lineOpts = (title: string) => ({
  responsive: true,
  plugins: { legend: { display: false }, title: { display: true, text: title, color: '#94A3B8', font: { size: 12 } } },
  scales: {
    x: { ticks: { color: '#64748B', maxTicksLimit: 6 }, grid: { color: '#1E293B' } },
    y: { ticks: { color: '#64748B' }, grid: { color: '#1E293B' } },
  },
});

const barOpts = (title: string) => ({
  responsive: true,
  plugins: { legend: { display: false }, title: { display: true, text: title, color: '#94A3B8', font: { size: 12 } } },
  scales: {
    x: { ticks: { color: '#64748B' }, grid: { color: '#1E293B' } },
    y: { min: 0, max: 7, ticks: { color: '#64748B', stepSize: 1 }, grid: { color: '#1E293B' } },
  },
});

interface Props {
  entries: ProgressEntry[];
  goalLine?: { startWeight: number; targetWeight: number; startDate: Date; targetDate: Date } | null;
}

// Group entries by ISO week for adherence bar chart
function groupByWeek(entries: ProgressEntry[]) {
  const weeks: Record<string, number[]> = {};
  entries.forEach(e => {
    const d = new Date(e.date);
    d.setDate(d.getDate() - d.getDay()); // Sunday of that week
    const key = fmt(d);
    if (!weeks[key]) weeks[key] = [];
    weeks[key].push(e.adherenceDays);
  });
  return { labels: Object.keys(weeks), values: Object.values(weeks).map(v => Math.round(v.reduce((a, b) => a + b, 0) / v.length)) };
}

export default function ProgressCharts({ entries, goalLine }: Props) {
  if (entries.length === 0) return (
    <div className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-8 text-center text-gray-500">
      Log your first entry to see charts.
    </div>
  );

  const labels = entries.map(e => fmt(e.date));
  const hasEnergy = entries.some(e => e.energyScore !== null);

  // Goal trajectory line
  const goalPoints = goalLine ? labels.map((_, i) => {
    const t = entries[i].date.getTime();
    const { startDate, targetDate, startWeight, targetWeight } = goalLine;
    const ratio = (t - startDate.getTime()) / (targetDate.getTime() - startDate.getTime());
    return +(startWeight + ratio * (targetWeight - startWeight)).toFixed(1);
  }) : [];

  const weekData = groupByWeek(entries);

  return (
    <div className="space-y-6">
      {/* Weight */}
      <div className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-5">
        <Line
          options={lineOpts('Weight (kg)')}
          data={{
            labels,
            datasets: [
              {
                label: 'Weight',
                data: entries.map(e => e.weightKg),
                borderColor: '#22C55E',
                backgroundColor: 'rgba(34,197,94,0.08)',
                fill: true,
                tension: 0.3,
                pointRadius: 4,
                pointBackgroundColor: '#22C55E',
              },
              ...(goalLine && goalPoints.length ? [{
                label: 'Goal',
                data: goalPoints,
                borderColor: '#475569',
                borderDash: [6, 3],
                pointRadius: 0,
                fill: false,
                tension: 0,
              }] : []),
            ],
          }}
        />
      </div>

      {/* Waist */}
      <div className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-5">
        <Line
          options={lineOpts('Waist (cm)')}
          data={{
            labels,
            datasets: [{
              data: entries.map(e => e.waistCm),
              borderColor: '#60A5FA',
              backgroundColor: 'rgba(96,165,250,0.08)',
              fill: true,
              tension: 0.3,
              pointRadius: 4,
              pointBackgroundColor: '#60A5FA',
            }],
          }}
        />
      </div>

      {/* BMI */}
      <div className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-5">
        <Line
          options={lineOpts('BMI')}
          data={{
            labels,
            datasets: [{
              data: entries.map(e => e.bmi),
              borderColor: '#A78BFA',
              backgroundColor: 'rgba(167,139,250,0.08)',
              fill: true,
              tension: 0.3,
              pointRadius: 4,
              pointBackgroundColor: '#A78BFA',
            }],
          }}
        />
      </div>

      {/* Adherence */}
      <div className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-5">
        <Bar
          options={barOpts('Diet Adherence (days/week)')}
          data={{
            labels: weekData.labels,
            datasets: [{
              data: weekData.values,
              backgroundColor: 'rgba(34,197,94,0.6)',
              borderColor: '#22C55E',
              borderWidth: 1,
              borderRadius: 4,
            }],
          }}
        />
      </div>

      {/* Energy score — only if at least one entry has it */}
      {hasEnergy && (
        <div className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-5">
          <Line
            options={lineOpts('Energy Score (1–5)')}
            data={{
              labels,
              datasets: [{
                data: entries.map(e => e.energyScore),
                borderColor: '#F97316',
                backgroundColor: 'rgba(249,115,22,0.08)',
                fill: true,
                tension: 0.3,
                pointRadius: 4,
                pointBackgroundColor: '#F97316',
                spanGaps: true,
              }],
            }}
          />
        </div>
      )}
    </div>
  );
}
