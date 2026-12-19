// Client-side service — calls the server-side /api/generate-plan route
// API key never reaches the browser. spec.md > Components > AI API Route

import { FormulaOutput } from './formulaEngine';

export interface GeneratePlanPayload {
  goal: string;
  targetWeightKg?: number;
  currentWeightKg: number;
  targetPeriodWeeks: number;
  foodType: string;
  mealsPerDay: number;
  planDuration: string;
  allergies: string;
  remarks: string;
  calorieTarget: number;
  macros: FormulaOutput['macros'];
}

export async function generateDietPlan(payload: GeneratePlanPayload): Promise<string> {
  const res = await fetch('/api/generate-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(data.error ?? 'Generation failed');
  return data.planContent as string;
}
