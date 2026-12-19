'use client';
import { FormulaOutput } from '@/lib/formulaEngine';

interface Props {
  planContent: string;
  formula: FormulaOutput;
  goal: string;
  onSave: () => void;
  onDownload: () => void;
  onEdit: () => void;
  onDiscard: () => void;
  saving: boolean;
}

export default function PlanOutput({ planContent, formula, goal, onSave, onDownload, onEdit, onDiscard, saving }: Props) {
  const goalLabel = goal === 'lose' ? 'Weight Loss' : goal === 'gain' ? 'Weight Gain' : 'Maintenance';

  // Markdown-to-HTML renderer — handles block and inline formatting
  const inline = (text: string) =>
    text
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em class="text-gray-300 not-italic font-medium">$1</em>');

  const renderPlan = (md: string) => {
    return md
      .split('\n')
      .map(line => {
        if (line.startsWith('## '))  return `<h2 class="text-green-400 font-bold text-base mt-6 mb-2">${inline(line.slice(3))}</h2>`;
        if (line.startsWith('### ')) return `<h3 class="text-white font-semibold text-sm mt-4 mb-1">${inline(line.slice(4))}</h3>`;
        if (line.startsWith('- '))  return `<p class="text-gray-400 text-sm pl-3 leading-relaxed">• ${inline(line.slice(2))}</p>`;
        if (line.startsWith('* '))  return `<p class="text-gray-400 text-sm pl-3 leading-relaxed">• ${inline(line.slice(2))}</p>`;
        if (line.trim() === '---')  return '<hr class="border-gray-800 my-4" />';
        if (line.trim() === '')     return '<div class="h-1"></div>';
        return `<p class="text-gray-300 text-sm leading-relaxed">${inline(line)}</p>`;
      })
      .join('');
  };

  return (
    <div>
      {/* Formula summary bar */}
      <div className="bg-[#1A1A1F] border border-gray-800 rounded-xl p-4 mb-6 grid grid-cols-4 gap-3 text-center">
        {[
          { label: 'Goal', value: goalLabel },
          { label: 'Daily kcal', value: formula.calorieTarget.toLocaleString() },
          { label: 'Protein', value: `${formula.macros.proteinG}g` },
          { label: 'Carbs / Fat', value: `${formula.macros.carbsG}g / ${formula.macros.fatG}g` },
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
        className="bg-[#1A1A1F] border border-gray-800 rounded-2xl p-6 mb-6 max-h-[60vh] overflow-y-auto"
        dangerouslySetInnerHTML={{ __html: renderPlan(planContent) }}
      />

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={onSave}
          disabled={saving}
          className="col-span-2 bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-semibold py-3 rounded-xl transition-colors"
        >
          {saving ? 'Saving…' : '💾 Save to My Plans'}
        </button>
        <button
          onClick={onDownload}
          className="bg-[#1A1A1F] border border-gray-700 hover:border-gray-500 text-gray-200 font-medium py-3 rounded-xl transition-colors text-sm"
        >
          ⬇ Download Plan
        </button>
        <button
          onClick={onEdit}
          className="bg-[#1A1A1F] border border-gray-700 hover:border-gray-500 text-gray-200 font-medium py-3 rounded-xl transition-colors text-sm"
        >
          ✏ Edit & Re-generate
        </button>
        <button
          onClick={onDiscard}
          className="col-span-2 text-gray-600 hover:text-gray-400 text-sm transition-colors py-1"
        >
          Discard
        </button>
      </div>
    </div>
  );
}
