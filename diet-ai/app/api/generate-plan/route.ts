import { NextRequest, NextResponse } from 'next/server';

function buildPrompt(data: {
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
  macros: { proteinG: number; carbsG: number; fatG: number };
}): string {
  const daysMap: Record<string, string> = { daily: '1 day', weekly: '7 days', monthly: '30 days' };
  const durationLabel = daysMap[data.planDuration] ?? '7 days';
  const mealNames =
    data.mealsPerDay === 2
      ? 'Breakfast/Brunch and Dinner'
      : 'Breakfast, Lunch, and Dinner';
  const goalLabel =
    data.goal === 'lose'
      ? `Lose weight (from ${data.currentWeightKg}kg${data.targetWeightKg ? ` to ${data.targetWeightKg}kg` : ''} in ${data.targetPeriodWeeks} weeks)`
      : data.goal === 'gain'
      ? `Gain weight (from ${data.currentWeightKg}kg${data.targetWeightKg ? ` to ${data.targetWeightKg}kg` : ''} in ${data.targetPeriodWeeks} weeks)`
      : `Maintain weight at ${data.currentWeightKg}kg`;

  return `You are a certified nutritionist. Create a detailed, personalised ${durationLabel} diet plan.

GOAL: ${goalLabel}
FOOD TYPE: ${data.foodType} — strictly follow this, no exceptions
MEALS PER DAY: ${data.mealsPerDay} (${mealNames})
DAILY TARGETS: ${data.calorieTarget} kcal | Protein: ${data.macros.proteinG}g | Carbs: ${data.macros.carbsG}g | Fat: ${data.macros.fatG}g
${data.allergies ? `ALLERGIES/AVOID: ${data.allergies}` : ''}
${data.remarks ? `ADDITIONAL NOTES: ${data.remarks}` : ''}

Output ONLY the day-by-day plan. No introduction, no "How to use this plan", no tips section, no summary, no closing notes. Just the meals.

Use EXACTLY this format for every meal — no variations:

## Day 1
### Breakfast
**[Dish name]**
- Ingredients: [ingredient 1 (quantity), ingredient 2 (quantity), ...]
- Portions: [single serving description, e.g. "1 bowl (300g)"]
- Macros: [X]kcal | P:[X]g | C:[X]g | F:[X]g

### Lunch
**[Dish name]**
- Ingredients: [...]
- Portions: [...]
- Macros: [X]kcal | P:[X]g | C:[X]g | F:[X]g

---

Rules:
- Strictly respect food type: ${data.foodType}
- Each day total must be close to ${data.calorieTarget} kcal
- Macros line must always follow this exact format: [X]kcal | P:[X]g | C:[X]g | F:[X]g
- Meals must be practical, named, and varied
- Include locally common foods${data.remarks?.toLowerCase().includes('indian') ? ' — Indian cuisine preferred' : ''}
- For monthly plans, vary meals across weeks`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = buildPrompt(body);
    const provider = process.env.AI_PROVIDER ?? 'anthropic';
    const model = process.env.AI_MODEL ?? 'claude-sonnet-4-5';
    const apiKey = process.env.AI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: 'AI_API_KEY not configured' }, { status: 500 });
    }

    // Monthly plans need more tokens — weekly ~3k, monthly ~10k+
    const planDuration = body.planDuration as string;
    const maxTokens = planDuration === 'monthly' ? 12000 : planDuration === 'weekly' ? 6000 : 2000;

    let planContent = '';

    if (provider === 'anthropic') {
      const Anthropic = (await import('@anthropic-ai/sdk')).default;
      const client = new Anthropic({ apiKey });
      const message = await client.messages.create({
        model,
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: prompt }],
      });
      planContent = message.content[0].type === 'text' ? message.content[0].text : '';
    } else if (provider === 'openai') {
      const OpenAI = (await import('openai')).default;
      const baseURL = process.env.AI_BASE_URL;
      const client = new OpenAI({ apiKey, ...(baseURL ? { baseURL } : {}) });
      const completion = await client.chat.completions.create({
        model,
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: prompt }],
      });
      planContent = completion.choices[0]?.message?.content ?? '';
      // Groq rate limit note: free tier is ~6k tokens/min — monthly plans may be slow
    } else {
      return NextResponse.json({ error: `Unknown AI_PROVIDER: ${provider}` }, { status: 500 });
    }

    if (!planContent) {
      return NextResponse.json({ error: 'AI returned empty response' }, { status: 500 });
    }

    return NextResponse.json({ planContent });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Plan generation failed';
    console.error(`AI generation error [provider=${process.env.AI_PROVIDER} model=${process.env.AI_MODEL}]:`, err);
    return NextResponse.json(
      { error: msg.includes('does not exist') ? `Model "${process.env.AI_MODEL}" not found on this provider. Check console.groq.com → Models for available model names.` : msg },
      { status: 500 }
    );
  }
}
