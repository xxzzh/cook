import type { ShoppingItem } from "@/lib/types";

export type SupermarketAisle =
  | "蔬菜菌菇"
  | "肉禽蛋奶与水产"
  | "豆制品与主食"
  | "调味与干货"
  | "其他食材";

export const aisleOrder: readonly SupermarketAisle[] = [
  "蔬菜菌菇",
  "肉禽蛋奶与水产",
  "豆制品与主食",
  "调味与干货",
  "其他食材",
];

export type MergedShoppingItem = {
  key: string;
  name: string;
  displayAmount: string;
  aisle: SupermarketAisle;
  allChecked: boolean;
  itemIds: string[];
  sourceRecipeIds: string[];
};

export function classifyAisle(name: string): SupermarketAisle {
  if (/鸡|猪|牛|鱼|鳕|虾|肉|蛋|牛奶|奶酪|黄油|培根|排骨|酸奶/.test(name)) {
    return "肉禽蛋奶与水产";
  }
  if (/菜|菠菜|西兰花|番茄|圣女果|黄瓜|西葫芦|土豆|红薯|茄子|甜椒|甜豆|豌豆|萝卜|胡萝卜|莲藕|洋葱|蘑菇|香菇|木耳|西芹|冬瓜|玉米|生菜|沙拉|牛油果|苹果|柠檬|大葱|小葱|大蒜|姜|生姜|姜末/.test(name)) {
    return "蔬菜菌菇";
  }
  if (/豆腐|豆干|面条|意大利面|意面|粉条|燕麦|米饭|吐司|面包|卷饼/.test(name)) {
    return "豆制品与主食";
  }
  if (/油|盐|生抽|老抽|酱油|蚝油|醋|糖|淀粉|面粉|胡椒|花椒|迷迭香|肉桂|芝麻|花生|辣椒|味噌|味淋|料酒|豆瓣酱|咖喱|木鱼花|可乐|紫菜|裙带菜|饮用水|水/.test(name)) {
    return "调味与干货";
  }
  return "其他食材";
}

function parseSimpleQuantity(raw: string): { value: number; unit: string } | null {
  const cleaned = raw.trim().replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
  // 跳过带 "+" 的复合写法（如 "1 L 焯菜 + 1 汤匙调汁"）以免强行错合
  if (cleaned.includes("+") || cleaned.includes("上限")) return null;

  const match = cleaned.match(/^(\d+\s*\/\s*\d+|\d+(?:\.\d+)?)\s*(g|mL|L|个|瓣|片|根|碗|茶匙|汤匙|小撮|块)$/i);
  if (!match) return null;

  const numText = match[1];
  let value: number;
  if (numText.includes("/")) {
    const [n, d] = numText.split("/").map((part) => Number(part.trim()));
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
    value = n / d;
  } else {
    value = Number(numText);
  }
  if (!Number.isFinite(value)) return null;

  let unit = match[2];
  if (unit.toLowerCase() === "ml") unit = "mL";
  if (unit.toLowerCase() === "l") {
    return { value: value * 1000, unit: "mL" };
  }
  if (unit === "汤匙") {
    return { value: value * 3, unit: "茶匙" };
  }
  return { value, unit };
}

function formatMergedAmount(value: number, unit: string): string {
  if (unit === "mL" && value >= 1000 && value % 100 === 0) {
    const liters = value / 1000;
    return `${Number.isInteger(liters) ? liters : liters.toFixed(1)} L`;
  }
  if (unit === "茶匙" && value >= 3 && value % 3 === 0) {
    return `${value / 3} 汤匙`;
  }
  const rounded = Math.round(value * 4) / 4;
  if (Math.abs(rounded - 0.25) < 0.01) return `1/4 ${unit}`;
  if (Math.abs(rounded - 0.5) < 0.01) return `1/2 ${unit}`;
  if (Math.abs(rounded - 0.75) < 0.01) return `3/4 ${unit}`;
  const numStr = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, "");
  return `${numStr} ${unit}`;
}

export function scaleAmount(amount: string, factor: number): string {
  if (!Number.isFinite(factor) || Math.abs(factor - 1) < 0.01) return amount;
  const parsed = parseSimpleQuantity(amount);
  if (!parsed) return amount;
  return formatMergedAmount(parsed.value * factor, parsed.unit);
}

export function combineAmounts(amounts: readonly string[], scaleFactor = 1): string {
  if (amounts.length === 0) return "";
  if (amounts.length === 1) return scaleAmount(amounts[0], scaleFactor);

  const unitTotals = new Map<string, number>();
  const rawExtras: string[] = [];

  for (const amount of amounts) {
    const parsed = parseSimpleQuantity(amount);
    if (parsed) {
      unitTotals.set(parsed.unit, (unitTotals.get(parsed.unit) ?? 0) + parsed.value * scaleFactor);
    } else {
      rawExtras.push(amount);
    }
  }

  const parts: string[] = [];
  for (const [unit, total] of unitTotals.entries()) {
    parts.push(formatMergedAmount(total, unit));
  }
  for (const extra of rawExtras) {
    parts.push(extra);
  }
  return parts.join(" + ");
}

export function mergeShoppingItems(
  items: readonly ShoppingItem[],
  scaleFactor = 1,
): MergedShoppingItem[] {
  const byName = new Map<string, ShoppingItem[]>();
  for (const item of items) {
    const key = item.name.trim();
    const list = byName.get(key) ?? [];
    list.push(item);
    byName.set(key, list);
  }

  const merged: MergedShoppingItem[] = [];
  for (const [name, list] of byName.entries()) {
    const sourceRecipeIds = [
      ...new Set(list.map((i) => i.sourceRecipeId).filter((id): id is string => Boolean(id))),
    ];
    merged.push({
      key: name,
      name,
      displayAmount: combineAmounts(
        list.map((i) => i.amount),
        scaleFactor,
      ),
      aisle: classifyAisle(name),
      allChecked: list.every((i) => i.checked),
      itemIds: list.map((i) => i.id),
      sourceRecipeIds,
    });
  }

  return merged.sort((a, b) => {
    const aisleDiff = aisleOrder.indexOf(a.aisle) - aisleOrder.indexOf(b.aisle);
    if (aisleDiff !== 0) return aisleDiff;
    return a.name.localeCompare(b.name, "zh-CN");
  });
}

export function formatShoppingChecklistText(
  items: readonly MergedShoppingItem[],
  servings: number,
): string {
  const pending = items.filter((i) => !i.allChecked);
  if (pending.length === 0) return "";
  const lines: string[] = [`【灶台进化 · 买菜清单（${servings} 人份，共 ${pending.length} 种）】`];
  for (const aisle of aisleOrder) {
    const group = pending.filter((i) => i.aisle === aisle);
    if (group.length === 0) continue;
    lines.push(`\n▸ ${aisle}`);
    for (const item of group) {
      lines.push(`- ${item.name}：${item.displayAmount}`);
    }
  }
  return lines.join("\n");
}
