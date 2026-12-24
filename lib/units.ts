/**
 * 常用厨房量勺与克重/毫升换算说明（标准量勺：1 茶匙 = 5 mL，1 汤匙 = 15 mL）。
 * 用于在食材清单、分步做法与调味换算台中为没有量勺的新手提供直观 g / mL 参考。
 */

function parseLeadingAmount(text: string): number | null {
  const frac = text.match(/(\d+)\s*\/\s*(\d+)/);
  if (frac) {
    const den = Number(frac[2]);
    return den ? Number(frac[1]) / den : null;
  }
  const num = text.match(/\d+(?:\.\d+)?/);
  return num ? Number(num[0]) : null;
}

function formatNum(value: number): string {
  if (value < 1) {
    const rounded = Math.round(value * 10) / 10;
    return rounded.toFixed(1).replace(/\.0$/, "");
  }
  const rounded = Math.round(value * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

type DensityRule = {
  match: RegExp;
  unit: "g" | "mL";
  perTsp: number;
};

const densityRules: DensityRule[] = [
  { match: /细盐|食盐|盐/, unit: "g", perTsp: 6 },
  { match: /白糖|细砂糖|糖/, unit: "g", perTsp: 4 },
  { match: /淀粉/, unit: "g", perTsp: 3 },
  { match: /面粉/, unit: "g", perTsp: 2.7 },
  { match: /豆瓣酱|味噌/, unit: "g", perTsp: 6 },
  { match: /姜末|姜泥|蒜末/, unit: "g", perTsp: 4 },
  { match: /芝麻/, unit: "g", perTsp: 3 },
  { match: /迷迭香|百里香|花椒粉|胡椒粉|肉桂粉/, unit: "g", perTsp: 2 },
  { match: /油|生抽|老抽|酱油|醋|柠檬汁|味淋|料酒|水|蜂蜜|汤汁|淋汁/, unit: "mL", perTsp: 5 },
];

function convertSpoon(tspCount: number, contextHint: string): string {
  const rule = densityRules.find((item) => item.match.test(contextHint));
  if (!rule) {
    return `约 ${formatNum(tspCount * 5)} mL`;
  }
  return `约 ${formatNum(tspCount * rule.perTsp)} ${rule.unit}`;
}

export function explainIngredientUnit(name: string, amount: string): string | null {
  const hasTsp = /茶匙/.test(amount);
  const hasTbsp = /汤匙/.test(amount);
  const hasPinch = /小撮/.test(amount) && !/约\s*\d/.test(amount);

  if (hasPinch && !hasTsp && !hasTbsp) {
    return "约 0.2–0.5 g";
  }
  if (!hasTsp && !hasTbsp) return null;

  const spoonSegment = amount.match(/(?:\d+\s*\/\s*\d+|\d+(?:\.\d+)?|半)\s*(?:平)?(?:茶匙|汤匙)/);
  if (!spoonSegment) return null;

  const raw = spoonSegment[0];
  const count = raw.includes("半") ? 0.5 : parseLeadingAmount(raw);
  if (count === null) return null;

  const tspCount = /汤匙/.test(raw) ? count * 3 : count;
  return convertSpoon(tspCount, name);
}

export function explainSeasoningAmount(name: string, count: number, unit: string): string | null {
  if (unit !== "茶匙" && unit !== "汤匙") return null;
  const tspCount = unit === "汤匙" ? count * 3 : count;
  return convertSpoon(tspCount, name);
}

export type StepTextSegment = {
  text: string;
  unitHint?: string;
};

/**
 * 扫描步骤文字中所有「茶匙 / 汤匙」用量，结合紧随其后的食材关键词自动附带 g / mL 说明。
 * 自动跳过已经带有 mL/g 说明的片段（如 "5 mL 茶匙"）。
 */
export function splitStepWithUnitHints(text: string): StepTextSegment[] {
  const regex = /(\d+\s*\/\s*\d+|\d+(?:\.\d+)?|半)\s*(?:平)?(茶匙|汤匙)/g;
  const segments: StepTextSegment[] = [];
  let cursor = 0;

  for (const match of text.matchAll(regex)) {
    const start = match.index ?? 0;
    const raw = match[0];
    const end = start + raw.length;
    const before = text.slice(Math.max(0, start - 10), start);
    const after = text.slice(end, end + 12);

    // 跳过“5 mL 茶匙”这类已经显式写出毫升的说明
    if (/mL\s*$/i.test(before) || /^[（(]约/.test(after)) {
      continue;
    }

    const numPart = match[1];
    const spoonUnit = match[2];
    const count = numPart === "半" ? 0.5 : parseLeadingAmount(numPart);
    if (count === null) continue;

    const tspCount = spoonUnit === "汤匙" ? count * 3 : count;
    // 结合后 8 字食材名称（或前 6 字上下文）判断按 mL 还是按 g 换算
    const context = after.slice(0, 8) + " " + before.slice(-6);
    const hint = convertSpoon(tspCount, context);

    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start) });
    }
    segments.push({ text: raw, unitHint: hint });
    cursor = end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }
  return segments.length ? segments : [{ text }];
}
