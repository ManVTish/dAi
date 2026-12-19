'use client';
import Link from 'next/link';

interface PlanCardProps {
  id: string;
  name: string;
  goal: string;
  planDuration: string;
  createdAt: Date;
  onDelete: (id: string) => void;
}

const GOAL_LABELS: Record<string, string> = {
  lose: '⬇ Weight Loss',
  gain: '⬆ Weight Gain',
  maintain: '⟳ Maintenance',
};

const DURATION_LABELS: Record<string, string> = {
  daily: '1-Day Plan',
  weekly: '7-Day Plan',
  monthly: '30-Day Plan',
};

export default function PlanCard({ id, name, goal, planDuration, createdAt, onDelete }: PlanCardProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    if (confirm(`Delete "${name}"? This cannot be undone.`)) {
      onDelete(id);
    }
  };

  return (
    <Link
      href={`/plans/${id}`}
      className="block bg-[#1A1A1F] border border-gray-800 hover:border-gray-600 rounded-2xl p-5 transition-colors group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold truncate group-hover:text-green-400 transition-colors">{name}</h3>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full">
              {GOAL_LABELS[goal] ?? goal}
            </span>
            <span className="text-xs text-gray-500">
              {DURATION_LABELS[planDuration] ?? planDuration}
            </span>
            <span className="text-xs text-gray-600">
              {createdAt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </div>
        <button
          onClick={handleDelete}
          className="text-gray-700 hover:text-red-400 transition-colors p-1 shrink-0 opacity-0 group-hover:opacity-100"
          title="Delete plan"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </Link>
  );
}
