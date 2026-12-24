import type { Ingredient } from "@/lib/types";

export type FridgePreset = {
  id: string;
  label: string;
  keywords: readonly string[];
};

export const fridgePresets: readonly FridgePreset[] = [
  { id: "egg", label: "鸡蛋", keywords: ["鸡蛋"] },
  { id: "tomato", label: "番茄", keywords: ["番茄"] },
  { id: "tofu", label: "豆腐", keywords: ["豆腐", "豆干"] },
  { id: "chicken", label: "鸡肉", keywords: ["鸡腿", "鸡胸", "鸡肉"] },
  { id: "pork-beef", label: "猪肉 / 牛肉", keywords: ["猪", "牛", "肉丸", "绞肉"] },
  { id: "fish", label: "鱼片 / 鳕鱼", keywords: ["鱼"] },
  { id: "potato", label: "土豆", keywords: ["土豆"] },
  { id: "onion", label: "洋葱", keywords: ["洋葱"] },
  { id: "greens", label: "青菜 / 菠菜 / 菜心", keywords: ["小白菜", "菠菜", "菜心"] },
  { id: "cabbage", label: "卷心菜 / 大白菜", keywords: ["卷心菜", "大白菜"] },
  { id: "broccoli", label: "西兰花", keywords: ["西兰花"] },
  { id: "mushroom", label: "蘑菇 / 香菇", keywords: ["蘑菇", "香菇"] },
  { id: "cucumber-zucchini", label: "黄瓜 / 西葫芦", keywords: ["黄瓜", "西葫芦"] },
  { id: "carrot-radish", label: "胡萝卜 / 白萝卜", keywords: ["胡萝卜", "白萝卜", "莲藕"] },
  { id: "noodle-rice", label: "面条 / 意面 / 米饭 / 燕麦", keywords: ["面", "米饭", "粉条", "燕麦", "吐司"] },
];

// 基础油盐酱醋和水视为厨房常备，不计入「缺少主料」
const pantryStaplePattern =
  /^(饮用水|食用油|橄榄油|无盐黄油|香油|细盐|生抽|老抽|米醋|白醋|糖|白糖|玉米淀粉|面粉|黑胡椒粉|花椒粉|肉桂粉|干迷迭香|小葱|大葱|大蒜|姜|生姜|姜末|干辣椒|熟白芝麻|味淋|白味噌|豆瓣酱|柠檬汁)/;

export function isCoreIngredient(name: string): boolean {
  return !pantryStaplePattern.test(name.trim());
}

export type FridgeMatchResult = {
  matchedCore: Ingredient[];
  missingCore: Ingredient[];
  totalCore: number;
  ratio: number;
};

export function evaluateFridgeMatch(
  ingredients: readonly Ingredient[],
  selectedPresetIds: readonly string[],
): FridgeMatchResult {
  const core = ingredients.filter((item) => isCoreIngredient(item.name));
  if (selectedPresetIds.length === 0) {
    return { matchedCore: [], missingCore: core, totalCore: core.length, ratio: 0 };
  }

  const activeKeywords = fridgePresets
    .filter((preset) => selectedPresetIds.includes(preset.id))
    .flatMap((preset) => preset.keywords);

  const matchedCore: Ingredient[] = [];
  const missingCore: Ingredient[] = [];

  for (const item of core) {
    if (activeKeywords.some((kw) => item.name.includes(kw))) {
      matchedCore.push(item);
    } else {
      missingCore.push(item);
    }
  }

  const ratio = core.length ? matchedCore.length / core.length : 0;
  return { matchedCore, missingCore, totalCore: core.length, ratio };
}
