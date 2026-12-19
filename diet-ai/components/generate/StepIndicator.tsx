'use client';

interface StepIndicatorProps {
  current: number;
  total: number;
  labels: string[];
}

export default function StepIndicator({ current, total, labels }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {labels.map((label, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors
                ${done ? 'bg-green-500 border-green-500 text-black' :
                  active ? 'border-green-500 text-green-400 bg-green-500/10' :
                  'border-gray-700 text-gray-600'}`}>
                {done ? '✓' : step}
              </div>
              <span className={`text-xs mt-1 whitespace-nowrap ${active ? 'text-green-400' : done ? 'text-gray-400' : 'text-gray-600'}`}>
                {label}
              </span>
            </div>
            {step < total && (
              <div className={`flex-1 h-px mx-2 mb-4 ${done ? 'bg-green-500' : 'bg-gray-700'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
