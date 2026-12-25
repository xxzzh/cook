import { cards, cardGroups } from "@/data/cards";
import { recipeCollections } from "@/data/collections";
import { orderedSkills, recipeCategoriesById, recipes, stagesById } from "@/data";
import { pantryEntries } from "@/data/pantry-guide";
import { rescueCases, rescueCategories } from "@/data/rescue-guide";
import { safetyTopics } from "@/data/safety";
import { getDietaryTags, type DietaryTag } from "@/lib/meal-planner-engine";

export type SearchItem = {
  id: string;
  kind: "recipe" | "skill" | "card" | "pantry" | "safety" | "rescue" | "collection";
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
};

const synonymRules: readonly [RegExp, string][] = [
  [/番茄/, "西红柿 茄汁"],
  [/土豆/, "马铃薯 洋芋"],
  [/卷心菜/, "包菜 圆白菜 甘蓝 手撕包菜"],
  [/西兰花/, "花椰菜 绿花菜"],
  [/黄瓜/, "青瓜"],
  [/小白菜|菜心/, "青菜 绿叶菜"],
  [/大白菜/, "白菜 娃娃菜"],
  [/三文鱼/, "鲑鱼"],
  [/青花鱼|鲭鱼/, "青花鱼 鲭鱼 烤鱼"],
  [/肥牛/, "牛肉 牛丼 盖饭"],
  [/虾/, "虾仁 海鲜 大虾"],
  [/鸡胸|鸡腿|鸡翅/, "鸡肉 禽肉"],
  [/豆腐/, "豆制品 嫩豆腐 老豆腐"],
  [/蒸锅/, "蒸菜 零油烟 免炒"],
  [/意面|意大利面/, "意粉 意大利面 西餐主食"],
];

const dietaryKeywordMap: Record<DietaryTag, string> = {
  "fat-loss": "减脂 减脂餐 高蛋白 刷脂 低卡",
  "weight-control": "控体重 轻食 低负担 稳体重",
  "low-oil": "少油 少油烟 零油烟 清爽 清淡",
  quick: "快手 15分钟 下班 简单",
  comfort: "下饭 硬菜 家常",
};

export function expandSearchKeywords(base: string): string {
  const extras: string[] = [];
  for (const [pattern, aliases] of synonymRules) {
    if (pattern.test(base)) {
      extras.push(aliases);
    }
  }
  const tokens = `${base} ${extras.join(" ")}`
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  return [...new Set(tokens)].join(" ");
}

export function getGlobalSearchItems(): SearchItem[] {
  const recipeItems: SearchItem[] = recipes.map((recipe) => {
    const category = recipeCategoriesById.get(recipe.categoryId)?.title ?? "";
    const ingredientNames = recipe.ingredients.map((item) => item.name).join(" ");
    const dietaryTags = getDietaryTags({
      id: recipe.id,
      title: recipe.title,
      categoryId: recipe.categoryId,
      timeMinutes: recipe.timeMinutes,
      difficulty: recipe.difficulty,
      ingredientNames: recipe.ingredients.map((item) => item.name),
      tools: recipe.tools,
    });
    const dietaryKeywords = dietaryTags.map((t) => dietaryKeywordMap[t]).join(" ");
    const raw = `${recipe.title} ${category} ${recipe.difficulty} ${ingredientNames} ${recipe.tools.join(" ")} ${dietaryKeywords}`;
    return {
      id: `recipe-${recipe.id}`,
      kind: "recipe",
      title: recipe.title,
      subtitle: `${category} · ${recipe.timeMinutes} 分钟 · ${recipe.difficulty}`,
      href: `/recipes/${recipe.id}`,
      keywords: expandSearchKeywords(raw),
    };
  });

  const skillItems: SearchItem[] = orderedSkills.map((skill) => {
    const stage = stagesById.get(skill.stageId);
    return {
      id: `skill-${skill.id}`,
      kind: "skill",
      title: skill.title,
      subtitle: stage ? `阶段 ${stage.level} · ${stage.title}` : "技能关卡",
      href: `/skills/${skill.id}`,
      keywords: expandSearchKeywords(`${skill.title} ${skill.goal} ${stage?.title ?? ""}`),
    };
  });

  const cardItems: SearchItem[] = cards.map((card) => ({
    id: `card-${card.id}`,
    kind: "card",
    title: card.title,
    subtitle: `速查卡 · ${cardGroups[card.type].title}`,
    href: "/cards",
    keywords: expandSearchKeywords(`${card.title} ${card.content} ${card.action} ${cardGroups[card.type].title}`),
  }));

  const pantryItems: SearchItem[] = pantryEntries.map((entry) => ({
    id: `pantry-${entry.id}`,
    kind: "pantry",
    title: entry.title,
    subtitle: `厨房图鉴 · ${entry.subtitle}`,
    href: `/pantry#${entry.id}`,
    keywords: expandSearchKeywords(`${entry.title} ${entry.subtitle} ${entry.summary} ${entry.bestFor} ${entry.keyTip}`),
  }));

  const safetyItems: SearchItem[] = safetyTopics.map((topic) => ({
    id: `safety-${topic.id}`,
    kind: "safety",
    title: topic.title,
    subtitle: "厨房安全指南",
    href: "/safety",
    keywords: expandSearchKeywords(`${topic.title} ${topic.detail}`),
  }));

  const rescueItems: SearchItem[] = rescueCases.map((item) => ({
    id: `rescue-${item.id}`,
    kind: "rescue",
    title: item.symptom,
    subtitle: `翻车急救箱 · ${rescueCategories[item.category]}`,
    href: `/cards#rescue-${item.id}`,
    keywords: expandSearchKeywords(`${item.symptom} ${item.immediateFix} ${item.why} ${item.nextTime} 翻车 急救 补救`),
  }));

  const collectionItems: SearchItem[] = recipeCollections.map((col) => ({
    id: `collection-${col.id}`,
    kind: "collection",
    title: col.title,
    subtitle: `场景专题 · ${col.recipeIds.length} 道精选菜谱`,
    href: "/collections",
    keywords: expandSearchKeywords(`${col.title} ${col.subtitle} ${col.description} ${col.tips} 专题 场景`),
  }));

  return [
    ...recipeItems,
    ...skillItems,
    ...rescueItems,
    ...collectionItems,
    ...cardItems,
    ...pantryItems,
    ...safetyItems,
  ];
}
