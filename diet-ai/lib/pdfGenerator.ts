// PDF generator — native jsPDF + autotable (no screenshot, vector text, tiny file)
// spec.md > Components > PDF Generator

interface MealRow {
  meal: string;
  name: string;
  ingredients: string;
  macros: string;
}

interface DaySection {
  title: string;
  meals: MealRow[];
}

function clean(s: string) {
  return s.replace(/\*\*/g, '').replace(/\*/g, '').trim();
}

// Normalise macros to "380kcal\nP:12g  C:68g  F:7g"
function formatMacros(raw: string): string {
  if (!raw) return '';
  // Extract numbers from patterns like "380kcal | P:12g | C:68g | F:7g"
  //   or "~380 kcal | Protein: 12g | Carbs: 68g | Fat: 7g"
  const kcal = raw.match(/~?(\d+)\s*k?cal/i)?.[1] ?? '';
  const prot = raw.match(/P[^:]*:\s*(\d+)\s*g/i)?.[1] ?? raw.match(/protein[^:]*:\s*(\d+)/i)?.[1] ?? '';
  const carb = raw.match(/C[^:]*:\s*(\d+)\s*g/i)?.[1] ?? raw.match(/carb[^:]*:\s*(\d+)/i)?.[1] ?? '';
  const fat  = raw.match(/F[^:]*:\s*(\d+)\s*g/i)?.[1] ?? raw.match(/fat[^:]*:\s*(\d+)/i)?.[1] ?? '';
  if (!kcal && !prot) return clean(raw); // fall back to raw if nothing parsed
  const line2 = [prot && `P:${prot}g`, carb && `C:${carb}g`, fat && `F:${fat}g`].filter(Boolean).join('  ');
  return `${kcal ? kcal + 'kcal' : ''}${line2 ? '\n' + line2 : ''}`.trim();
}

function parsePlan(markdown: string): DaySection[] {
  const days: DaySection[] = [];
  let currentDay: DaySection | null = null;
  let currentMeal: MealRow | null = null;
  const bodyLines: string[] = [];

  // Skip non-plan sections
  const SKIP = /^(how to use|tips|note|introduction|summary|conclusion|guide)/i;

  const flushMeal = () => {
    if (!currentMeal || !currentDay) return;
    if (!currentMeal.ingredients) {
      currentMeal.ingredients = bodyLines.map(clean).filter(Boolean).join(', ');
    }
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
        // portions intentionally ignored — not shown in PDF
      } else if (/macros?:/i.test(lc) || /\d+\s*k?cal/i.test(lc)) {
        currentMeal.macros = formatMacros(clean(line.replace(/^[-*]\s*macros?:\s*/i, '')));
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

export async function generatePdf(
  elementId: string,
  filename: string,
  meta?: {
    planName?: string;
    goal?: string;
    calorieTarget?: number;
    macros?: { proteinG: number; carbsG: number; fatG: number };
    planContent?: string;
  }
): Promise<void> {
  try {
    const [jsPDFModule, autoTableModule] = await Promise.all([
      import('jspdf'),
      import('jspdf-autotable'),
    ]);
    const { jsPDF } = jsPDFModule;
    const autoTable = autoTableModule.default;

    const element = document.getElementById(elementId);
    const rawMarkdown = meta?.planContent ?? element?.innerText ?? '';

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();

    const GREEN      : [number,number,number] = [34, 197, 94];
    const DARK_GREEN : [number,number,number] = [21, 128, 61];
    const NEAR_BLACK : [number,number,number] = [15, 23, 42];
    const SLATE      : [number,number,number] = [100, 116, 139];
    const LIGHT_GREEN: [number,number,number] = [240, 253, 244];
    const WHITE      : [number,number,number] = [255, 255, 255];
    const ROW_ALT    : [number,number,number] = [248, 250, 252];

    const addPageFooter = (pageNum: number) => {
      doc.setFillColor(...LIGHT_GREEN);
      doc.rect(0, H - 10, W, 10, 'F');
      doc.setFontSize(7);
      doc.setTextColor(...SLATE);
      doc.setFont('helvetica', 'normal');
      doc.text('DietAI — Personalised Nutrition Plan', 14, H - 4);
      doc.text(`Page ${pageNum}`, W - 14, H - 4, { align: 'right' });
    };

    // ── Header ───────────────────────────────────────────────────────────────
    doc.setFillColor(...GREEN);
    doc.rect(0, 0, W, 20, 'F');
    // Accent stripe
    doc.setFillColor(...DARK_GREEN);
    doc.rect(0, 17, W, 3, 'F');

    doc.setTextColor(...WHITE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('DietAI', 14, 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(meta?.planName ?? 'Personalised Diet Plan', W - 14, 9, { align: 'right' });
    doc.setFontSize(8);
    doc.text(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }), W - 14, 15, { align: 'right' });

    let y = 26;

    // ── Summary strip ────────────────────────────────────────────────────────
    if (meta?.calorieTarget) {
      const goal = meta.goal === 'lose' ? 'Weight Loss' : meta.goal === 'gain' ? 'Weight Gain' : 'Maintenance';
      const items = [
        { label: 'Goal', value: goal },
        { label: 'Daily Calories', value: `${meta.calorieTarget} kcal` },
        { label: 'Protein', value: `${meta.macros?.proteinG ?? '—'} g` },
        { label: 'Carbs', value: `${meta.macros?.carbsG ?? '—'} g` },
        { label: 'Fat', value: `${meta.macros?.fatG ?? '—'} g` },
      ];
      const colW = (W - 28) / items.length;
      doc.setFillColor(...LIGHT_GREEN);
      doc.setDrawColor(...GREEN);
      doc.roundedRect(14, y, W - 28, 18, 3, 3, 'FD');

      items.forEach((item, i) => {
        const cx = 14 + colW * i + colW / 2;
        // Divider between items
        if (i > 0) {
          doc.setDrawColor(200, 240, 210);
          doc.line(14 + colW * i, y + 3, 14 + colW * i, y + 15);
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...DARK_GREEN);
        doc.text(item.value, cx, y + 8, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...SLATE);
        doc.text(item.label, cx, y + 14, { align: 'center' });
      });
      y += 24;
    }

    // ── Days ─────────────────────────────────────────────────────────────────
    const days = parsePlan(rawMarkdown);
    let pageNum = 1;
    addPageFooter(pageNum);

    if (days.length === 0) {
      doc.setFontSize(9);
      doc.setTextColor(...NEAR_BLACK);
      const lines = doc.splitTextToSize(rawMarkdown.replace(/[*#\-]/g, '').replace(/\n{3,}/g, '\n\n'), W - 28);
      doc.text(lines, 14, y);
    } else {
      days.forEach((day) => {
        const rows = day.meals.map(m => {
          const dishLine = m.name || '';
          const ingLine  = m.ingredients || '';
          // Keep dish name and ingredients separated by a unique marker for custom draw
          const cell2    = dishLine + (ingLine ? '\x01' + ingLine : '');
          return [m.meal, cell2, m.macros || ''];
        });

        autoTable(doc, {
          startY: y,
          head: [
            [{ content: day.title, colSpan: 3, styles: { halign: 'left', fillColor: GREEN, textColor: WHITE, fontStyle: 'bold', font: 'helvetica', fontSize: 11, cellPadding: { left: 5, top: 5, bottom: 5, right: 5 } } }],
            ['Meal', 'Dish & Ingredients', 'Macros'],
          ],
          body: rows.length > 0 ? rows : [['—', '—', '—']],
          styles: {
            font: 'helvetica',
            fontStyle: 'normal',
            fontSize: 9,
            cellPadding: { left: 4, top: 5, bottom: 5, right: 4 },
            overflow: 'linebreak',
            valign: 'top',
            textColor: NEAR_BLACK,
            lineColor: [220, 232, 220],
            lineWidth: 0.2,
          },
          headStyles: {
            fillColor: LIGHT_GREEN,
            textColor: DARK_GREEN,
            fontStyle: 'bold',
            font: 'helvetica',
            fontSize: 8,
            cellPadding: { left: 4, top: 4, bottom: 4, right: 4 },
          },
          columnStyles: {
            0: { cellWidth: 24 },
            1: { cellWidth: 'auto', minCellWidth: 80 },
            2: { cellWidth: 44 },
          },
          alternateRowStyles: { fillColor: ROW_ALT },
          rowPageBreak: 'avoid',
          margin: { left: 14, right: 14, bottom: 14 },
          didParseCell: (data) => {
            if (data.section === 'body') {
              if (data.column.index === 0) {
                // Meal label: bold, dark green
                data.cell.styles.fontStyle = 'bold';
                data.cell.styles.textColor = DARK_GREEN;
                data.cell.styles.fontSize = 8.5;
              } else if (data.column.index === 1) {
                // Suppress default rendering — we draw manually in didDrawCell
                data.cell.text = [''];
              } else if (data.column.index === 2) {
                // Suppress default rendering for macros — drawn manually
                data.cell.text = [''];
              }
            }
          },
          didDrawCell: (data) => {
            if (data.section !== 'body') return;
            if (data.column.index !== 1 && data.column.index !== 2) return;

            const { x, y: cy, width, height } = data.cell;
            const pad = 4;
            // PDF coordinate system is bottom-left origin, unit = points
            const ptPerMm = 72 / 25.4;
            const pH = doc.internal.pageSize.getHeight(); // mm
            const clipX = (x * ptPerMm).toFixed(3);
            const clipY = ((pH - cy - height) * ptPerMm).toFixed(3);
            const clipW = (width  * ptPerMm).toFixed(3);
            const clipH = (height * ptPerMm).toFixed(3);

            // Save graphics state and install clip rect so text cannot bleed
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const internal = (doc as any).internal;
            internal.write(`q ${clipX} ${clipY} ${clipW} ${clipH} re W n`);

            if (data.column.index === 1) {
              const raw = (data.row.raw as string[])[1] ?? '';
              const [dish, ing] = raw.split('\x01');
              let textY = cy + 5.5;

              if (dish) {
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(9);
                doc.setTextColor(...NEAR_BLACK);
                const lines = doc.splitTextToSize(dish, width - pad * 2);
                doc.text(lines, x + pad, textY);
                textY += lines.length * 4.5;
              }
              if (ing) {
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(7.5);
                doc.setTextColor(...SLATE);
                const ingLines = doc.splitTextToSize(ing, width - pad * 2);
                const maxLines = Math.floor((cy + height - textY - 2) / 3.8);
                doc.text(ingLines.slice(0, Math.max(1, maxLines)), x + pad, textY);
              }
            }

            if (data.column.index === 2) {
              const raw = (data.row.raw as string[])[2] ?? '';
              const [kcalLine, macroLine] = raw.split('\n');
              let textY = cy + 5.5;

              if (kcalLine) {
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(9.5);
                doc.setTextColor(...DARK_GREEN);
                doc.text(kcalLine.trim(), x + pad, textY);
                textY += 5.5;
              }
              if (macroLine) {
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(7.5);
                doc.setTextColor(...SLATE);
                doc.text(macroLine.trim(), x + pad, textY);
              }
            }

            // Restore graphics state (removes clip)
            internal.write('Q');
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(...NEAR_BLACK);
          },
          didDrawPage: () => {
            pageNum++;
            addPageFooter(pageNum);
          },
        });

        y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
      });
    }

    doc.save(`${filename}.pdf`);
  } catch (err) {
    console.error('PDF generation failed:', err);
    alert(`PDF generation failed: ${err instanceof Error ? err.message : err}`);
  }
}
