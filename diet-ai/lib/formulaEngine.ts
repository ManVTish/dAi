// Mifflin-St Jeor BMR + TDEE + macro calculations
// spec.md > Components > Formula Engine

export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: 'male' | 'female'
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

export function calculateTDEE(bmr: number, activityLevel: string): number {
  return Math.round(bmr * (ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.375));
}

export function calculateCalorieTarget(tdee: number, goal: string): number {
  if (goal === 'lose') return tdee - 500;
  if (goal === 'gain') return tdee + 300;
  return tdee;
}

export function calculateMacros(
  calorieTarget: number,
  foodType: string
): { proteinG: number; carbsG: number; fatG: number } {
  // Vegan: adjusted split (harder to hit protein without animal sources)
  const isVegan = foodType === 'vegan';
  const proteinPct = isVegan ? 0.25 : 0.30;
  const carbsPct = isVegan ? 0.50 : 0.40;
  const fatPct = isVegan ? 0.25 : 0.30;

  return {
    proteinG: Math.round((calorieTarget * proteinPct) / 4),
    carbsG: Math.round((calorieTarget * carbsPct) / 4),
    fatG: Math.round((calorieTarget * fatPct) / 9),
  };
}

export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export interface FormulaOutput {
  bmr: number;
  tdee: number;
  calorieTarget: number;
  macros: { proteinG: number; carbsG: number; fatG: number };
}

export function runFormula(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: 'male' | 'female';
  activityLevel: string;
  goal: string;
  foodType: string;
}): FormulaOutput {
  const bmr = calculateBMR(params.weightKg, params.heightCm, params.age, params.sex);
  const tdee = calculateTDEE(bmr, params.activityLevel);
  const calorieTarget = calculateCalorieTarget(tdee, params.goal);
  const macros = calculateMacros(calorieTarget, params.foodType);
  return { bmr, tdee, calorieTarget, macros };
}
