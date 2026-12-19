// Image generator — renders plan as styled HTML, captures with html2canvas, downloads PNG
// All styles are inline hex — zero Tailwind/oklch so html2canvas never crashes

interface MealRow { meal: string; name: string; ingredients: string; macros: string; }
interface DaySection { title: string; meals: MealRow[]; }

function clean(s: string) { return s.replace(/\*\*/g, '').replace(/\*/g, '').trim(); }

function formatMacros(raw: string): { kcal: string; rest: string } {
  if (!raw) return { kcal: '', rest: '' };
  const kcal = raw.match(/~?(\d+)\s*k?cal/i)?.[1] ?? '';
  const prot = raw.match(/P[^:]*:\s*(\d+)\s*g/i)?.[1] ?? raw.match(/protein[^:]*:\s*(\d+)/i)?.[1] ?? '';
  const carb = raw.match(/C[^:]*:\s*(\d+)\s*g/i)?.[1] ?? raw.match(/carb[^:]*:\s*(\d+)/i)?.[1] ?? '';
  const fat  = raw.match(/F[^:]*:\s*(\d+)\s*g/i)?.[1] ?? raw.match(/fat[^:]*:\s*(\d+)/i)?.[1] ?? '';
  const rest = [prot && `P:${prot}g`, carb && `C:${carb}g`, fat && `F:${fat}g`].filter(Boolean).join('  ');
  return { kcal: kcal ? `${kcal} kcal` : '', rest };
}

function parsePlan(markdown: string): DaySection[] {
  const days: DaySection[] = [];
  let currentDay: DaySection | null = null;
  let currentMeal: MealRow | null = null;
  const bodyLines: string[] = [];
  const SKIP = /^(how to use|tips|note|introduction|summary|conclusion|guide)/i;

  const flushMeal = () => {
    if (!currentMeal || !currentDay) return;
    if (!currentMeal.ingredients) currentMeal.ingredients = bodyLines.map(clean).filter(Boolean).join(', ');
    bodyLines.length = 0;
    currentDay.meals.push({ ...currentMeal });
    currentMeal = null;
  };

  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      const title = clean(line.slice(3));
      if (SKIP.test(title)) { flushMeal(); currentMeal = null; currentDay = null; continue; }
      flushMeal();
      if (currentDay) days.push(currentDay);
      currentDay = { title, meals: [] };
      continue;
    }
    if (line.startsWith('### ')) {
      const title = clean(line.slice(4));
      if (SKIP.test(title)) { flushMeal(); currentMeal = null; continue; }
      flushMeal();
      if (currentDay) currentMeal = { meal: title, name: '', ingredients: '', macros: '' };
      continue;
    }
    if (line === '---') { flushMeal(); continue; }
    if (currentMeal) {
      const lc = line.toLowerCase();
      if (/^[-*]\s*ingredients?:/i.test(line)) {
        currentMeal.ingredients = clean(line.replace(/^[-*]\s*ingredients?:\s*/i, ''));
      } else if (/^[-*]\s*(portions?|serving)/i.test(line)) {
        // ignored
      } else if (/macros?:/i.test(lc) || /\d+\s*k?cal/i.test(lc)) {
        const r = formatMacros(clean(line.replace(/^[-*]\s*macros?:\s*/i, '')));
        currentMeal.macros = r.kcal + (r.rest ? '\n' + r.rest : '');
      } else if (/^\*\*.+\*\*$/.test(line)) {
        currentMeal.name = clean(line);
      } else if (/^[-*]\s/.test(line)) {
        bodyLines.push(clean(line.slice(2)));
      } else if (!currentMeal.name && !/^#/.test(line)) {
        currentMeal.name = clean(line);
      }
    }
  }
  flushMeal();
  if (currentDay) days.push(currentDay);
  return days;
}

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildHtml(
  days: DaySection[],
  rawMarkdown: string,
  meta?: { planName?: string; userName?: string; goal?: string; calorieTarget?: number; macros?: { proteinG: number; carbsG: number; fatG: number } }
): string {
  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const goal = meta?.goal === 'lose' ? 'Weight Loss' : meta?.goal === 'gain' ? 'Weight Gain' : 'Maintenance';
  const heading = meta?.userName
    ? `Personalised Diet Plan for ${meta.userName}`
    : 'Personalised Diet Plan';

  // Shared cell style
  const tdBase = 'padding:10px 12px;vertical-align:top;border:1px solid #d1fae5;font-size:13px;line-height:1.5;';
  const thBase = 'padding:8px 12px;text-align:left;background:#f0fdf4;color:#15803d;font-size:12px;font-weight:600;border:1px solid #d1fae5;';

  const summaryHtml = meta?.calorieTarget ? `
    <div style="display:flex;gap:0;margin:0 24px 20px;border:1px solid #22c55e;border-radius:8px;overflow:hidden;">
      ${[
        { l: 'Goal', v: goal },
        { l: 'Daily Calories', v: `${meta.calorieTarget} kcal` },
        { l: 'Daily Protein', v: `${meta.macros?.proteinG ?? '—'} g` },
        { l: 'Daily Carbs', v: `${meta.macros?.carbsG ?? '—'} g` },
        { l: 'Daily Fat', v: `${meta.macros?.fatG ?? '—'} g` },
      ].map((it, i) => `
        <div style="flex:1;text-align:center;padding:10px 6px;background:#f0fdf4;${i > 0 ? 'border-left:1px solid #bbf7d0;' : ''}">
          <div style="font-size:14px;font-weight:700;color:#15803d;">${esc(it.v)}</div>
          <div style="font-size:11px;color:#64748b;margin-top:2px;">${esc(it.l)}</div>
        </div>`).join('')}
    </div>` : '';

  const daysHtml = days.length === 0
    ? `<div style="padding:24px;font-size:13px;color:#0f172a;">${esc(rawMarkdown.replace(/[*#\-]/g, ''))}</div>`
    : days.map(day => `
      <div style="margin:0 24px 20px;">
        <div style="background:#22c55e;color:#fff;padding:10px 14px;font-size:14px;font-weight:700;border-radius:6px 6px 0 0;">${esc(day.title)}</div>
        <table style="width:100%;border-collapse:collapse;border:1px solid #d1fae5;border-top:none;">
          <thead>
            <tr>
              <th style="${thBase}width:90px;">Meal</th>
              <th style="${thBase}">Dish &amp; Ingredients</th>
              <th style="${thBase}width:130px;">Macros</th>
            </tr>
          </thead>
          <tbody>
            ${day.meals.map((m, i) => {
              const macros = formatMacros(m.macros || '');
              const bg = i % 2 === 0 ? '#ffffff' : '#f8fafc';
              return `<tr style="background:${bg};">
                <td style="${tdBase}font-weight:700;color:#15803d;width:90px;">${esc(m.meal)}</td>
                <td style="${tdBase}">
                  ${m.name ? `<div style="font-weight:600;color:#0f172a;margin-bottom:3px;">${esc(m.name)}</div>` : ''}
                  ${m.ingredients ? `<div style="color:#64748b;font-size:12px;">${esc(m.ingredients)}</div>` : ''}
                </td>
                <td style="${tdBase}width:130px;">
                  ${macros.kcal ? `<div style="font-weight:700;color:#15803d;font-size:14px;">${esc(macros.kcal)}</div>` : ''}
                  ${macros.rest ? `<div style="color:#64748b;font-size:11px;margin-top:2px;">${esc(macros.rest)}</div>` : ''}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`).join('');

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;background:#ffffff;width:860px;padding-bottom:24px;">
      <div style="background:#22c55e;padding:18px 24px 14px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div style="font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">${esc(heading)}</div>
          <div style="text-align:right;">
            <div style="font-size:13px;color:#ffffff;font-weight:600;">${esc(meta?.planName ?? 'Personalised Diet Plan')}</div>
            <div style="font-size:11px;color:#dcfce7;margin-top:2px;">${date}</div>
          </div>
        </div>
        <div style="height:3px;background:#15803d;margin-top:12px;border-radius:2px;"></div>
      </div>
      <div style="height:16px;"></div>
      ${summaryHtml}
      ${daysHtml}
      <div style="margin:16px 24px 0;text-align:center;font-size:11px;color:#94a3b8;">Personalised Nutrition Plan</div>
    </div>`;
}

export async function generateImage(
  elementId: string,
  filename: string,
  meta?: {
    planName?: string;
    userName?: string;
    goal?: string;
    calorieTarget?: number;
    macros?: { proteinG: number; carbsG: number; fatG: number };
    planContent?: string;
  }
): Promise<void> {
  try {
    const element = document.getElementById(elementId);
    const rawMarkdown = meta?.planContent ?? element?.innerText ?? '';
    const days = parsePlan(rawMarkdown);
    const html = buildHtml(days, rawMarkdown, meta);

    // Mount offscreen — inline styles only, no Tailwind classes → no oklch crash
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'position:fixed;left:-9999px;top:0;z-index:-1;';
    wrapper.innerHTML = html;
    document.body.appendChild(wrapper);

    const { default: html2canvas } = await import('html2canvas');
    const canvas = await html2canvas(wrapper.firstElementChild as HTMLElement, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    });

    document.body.removeChild(wrapper);

    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (err) {
    console.error('Image generation failed:', err);
    alert(`Image generation failed: ${err instanceof Error ? err.message : err}`);
  }
}
