import type { Ingredient } from "@/lib/types";

export type NutritionEstimate = {
  perServingKcal: number;
  perServingProteinG: number;
  perServingCarbsG: number;
  perServingFatG: number;
};

type DensityRule = {
  pattern: RegExp;
  kcalPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  gramsPerUnit?: number;
};

const densityRules: readonly DensityRule[] = [
  { pattern: /食用油|橄榄油|香油|黄油/, kcalPer100g: 884, proteinPer100g: 0, carbsPer100g: 0, fatPer100g: 98, gramsPerUnit: 5 },
  { pattern: /鸡胸/, kcalPer100g: 133, proteinPer100g: 24, carbsPer100g: 0, fatPer100g: 3.5 },
  { pattern: /鸡翅/, kcalPer100g: 203, proteinPer100g: 18, carbsPer100g: 0, fatPer100g: 14, gramsPerUnit: 40 },
  { pattern: /鸡腿|鸡肉/, kcalPer100g: 172, proteinPer100g: 19, carbsPer100g: 0, fatPer100g: 10 },
  { pattern: /三文鱼/, kcalPer100g: 208, proteinPer100g: 20, carbsPer100g: 0, fatPer100g: 13 },
  { pattern: /青花鱼|鲭鱼/, kcalPer100g: 205, proteinPer100g: 19, carbsPer100g: 0, fatPer100g: 13.8 },
  { pattern: /鳕鱼|鱼/, kcalPer100g: 96, proteinPer100g: 20, carbsPer100g: 0, fatPer100g: 1.5 },
  { pattern: /虾/, kcalPer100g: 93, proteinPer100g: 20, carbsPer100g: 0.5, fatPer100g: 1.2, gramsPerUnit: 16 },
  { pattern: /肥牛|牛腩|牛肉/, kcalPer100g: 220, proteinPer100g: 20, carbsPer100g: 0, fatPer100g: 15 },
  { pattern: /猪绞肉|五花/, kcalPer100g: 260, proteinPer100g: 17, carbsPer100g: 0, fatPer100g: 21 },
  { pattern: /里脊|猪|肉丸|排骨/, kcalPer100g: 175, proteinPer100g: 20, carbsPer100g: 0, fatPer100g: 10 },
  { pattern: /鸡蛋/, kcalPer100g: 143, proteinPer100g: 12.6, carbsPer100g: 1.1, fatPer100g: 9.5, gramsPerUnit: 55 },
  { pattern: /内酯豆腐|嫩豆腐/, kcalPer100g: 55, proteinPer100g: 5.5, carbsPer100g: 1.8, fatPer100g: 2.8 },
  { pattern: /板豆腐|豆腐|豆干/, kcalPer100g: 98, proteinPer100g: 10, carbsPer100g: 2.4, fatPer100g: 5.2 },
  { pattern: /牛油果/, kcalPer100g: 160, proteinPer100g: 2, carbsPer100g: 8.5, fatPer100g: 14.7, gramsPerUnit: 135 },
  { pattern: /芝士|奶酪/, kcalPer100g: 320, proteinPer100g: 20, carbsPer100g: 2, fatPer100g: 25, gramsPerUnit: 20 },
  { pattern: /牛奶/, kcalPer100g: 60, proteinPer100g: 3.2, carbsPer100g: 4.8, fatPer100g: 3.2 },
  { pattern: /吐司|面条|意大利面|意面|粉条|燕麦/, kcalPer100g: 345, proteinPer100g: 11, carbsPer100g: 70, fatPer100g: 2.5, gramsPerUnit: 40 },
  { pattern: /熟米饭|米饭/, kcalPer100g: 116, proteinPer100g: 2.6, carbsPer100g: 25.6, fatPer100g: 0.3, gramsPerUnit: 150 },
  { pattern: /土豆|红薯|莲藕|玉米/, kcalPer100g: 80, proteinPer100g: 2.2, carbsPer100g: 17.5, fatPer100g: 0.2, gramsPerUnit: 120 },
  { pattern: /咖喱块/, kcalPer100g: 490, proteinPer100g: 7, carbsPer100g: 42, fatPer100g: 32, gramsPerUnit: 18 },
  { pattern: /可乐/, kcalPer100g: 42, proteinPer100g: 0, carbsPer100g: 10.6, fatPer100g: 0 },
  { pattern: /花生|芝麻/, kcalPer100g: 570, proteinPer100g: 22, carbsPer100g: 18, fatPer100g: 46, gramsPerUnit: 5 },
  { pattern: /糖|味淋/, kcalPer100g: 380, proteinPer100g: 0, carbsPer100g: 95, fatPer100g: 0, gramsPerUnit: 5 },
  { pattern: /生抽|老抽|蚝油|豆瓣酱|味噌/, kcalPer100g: 90, proteinPer100g: 6, carbsPer100g: 12, fatPer100g: 1.5, gramsPerUnit: 6 },
  { pattern: /菜|西兰花|番茄|圣女果|黄瓜|西葫芦|茄子|甜椒|甜豆|萝卜|洋葱|蘑菇|香菇|木耳|西芹|生菜|沙拉|苹果/, kcalPer100g: 26, proteinPer100g: 1.8, carbsPer100g: 4.8, fatPer100g: 0.2, gramsPerUnit: 110 },
];

function estimateGrams(amount: string, rule: DensityRule): number {
  const cleaned = amount.trim().split("+")[0].trim();
  const match = cleaned.match(/^(\d+\s*\/\s*\d+|\d+(?:\.\d+)?)\s*(g|mL|L|个|只|块|片|根|瓣|碗|朵|茶匙|汤匙)/i);
  if (!match) return 0;

  let val: number;
  if (match[1].includes("/")) {
    const [n, d] = match[1].split("/").map((p) => Number(p.trim()));
    val = d ? n / d : 0;
  } else {
    val = Number(match[1]);
  }
  if (!Number.isFinite(val) || val <= 0) return 0;

  const unit = match[2];
  if (unit.toLowerCase() === "g" || unit.toLowerCase() === "ml") return val;
  if (unit.toLowerCase() === "l") return val * 1000;
  if (unit === "茶匙") return val * 5;
  if (unit === "汤匙") return val * 15;
  return val * (rule.gramsPerUnit ?? 50);
}

export function estimateRecipeNutrition(
  ingredients: readonly Ingredient[],
  servings = 2,
): NutritionEstimate {
  let totalKcal = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  for (const item of ingredients) {
    if (/^(饮用水|水|细盐|米醋|白醋|黑胡椒|白胡椒|花椒|葱|蒜|姜|柠檬)/.test(item.name)) {
      continue;
    }
    const rule = densityRules.find((r) => r.pattern.test(item.name));
    if (!rule) continue;
    const grams = estimateGrams(item.amount, rule);
    if (grams <= 0) continue;
    totalKcal += (grams / 100) * rule.kcalPer100g;
    totalProtein += (grams / 100) * rule.proteinPer100g;
    totalCarbs += (grams / 100) * rule.carbsPer100g;
    totalFat += (grams / 100) * rule.fatPer100g;
  }

  const divisor = Math.max(1, servings);
  return {
    perServingKcal: Math.max(40, Math.round(totalKcal / divisor / 10) * 10),
    perServingProteinG: Math.max(2, Math.round(totalProtein / divisor)),
    perServingCarbsG: Math.max(2, Math.round(totalCarbs / divisor)),
    perServingFatG: Math.max(1, Math.round(totalFat / divisor)),
  };
}
