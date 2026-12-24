import { cards, cardGroups } from "@/data/cards";
import { orderedSkills, recipeCategoriesById, recipes, stagesById } from "@/data";
import { pantryEntries } from "@/data/pantry-guide";
import { safetyTopics } from "@/data/safety";

export type SearchItem = {
  id: string;
  kind: "recipe" | "skill" | "card" | "pantry" | "safety";
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
};

export function getGlobalSearchItems(): SearchItem[] {
  const recipeItems: SearchItem[] = recipes.map((recipe) => {
    const category = recipeCategoriesById.get(recipe.categoryId)?.title ?? "";
    const ingredientNames = recipe.ingredients.map((item) => item.name).join(" ");
    return {
      id: `recipe-${recipe.id}`,
      kind: "recipe",
      title: recipe.title,
      subtitle: `${category} · ${recipe.timeMinutes} 分钟 · ${recipe.difficulty}`,
      href: `/recipes/${recipe.id}`,
      keywords: `${recipe.title} ${category} ${recipe.difficulty} ${ingredientNames} ${recipe.tools.join(" ")}`.toLowerCase(),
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
      keywords: `${skill.title} ${skill.goal} ${stage?.title ?? ""}`.toLowerCase(),
    };
  });

  const cardItems: SearchItem[] = cards.map((card) => ({
    id: `card-${card.id}`,
    kind: "card",
    title: card.title,
    subtitle: `速查卡 · ${cardGroups[card.type].title}`,
    href: "/cards",
    keywords: `${card.title} ${card.content} ${card.action} ${cardGroups[card.type].title}`.toLowerCase(),
  }));

  const pantryItems: SearchItem[] = pantryEntries.map((entry) => ({
    id: `pantry-${entry.id}`,
    kind: "pantry",
    title: entry.title,
    subtitle: `厨房图鉴 · ${entry.subtitle}`,
    href: `/pantry#${entry.id}`,
    keywords: `${entry.title} ${entry.subtitle} ${entry.summary} ${entry.bestFor} ${entry.keyTip}`.toLowerCase(),
  }));

  const safetyItems: SearchItem[] = safetyTopics.map((topic) => ({
    id: `safety-${topic.id}`,
    kind: "safety",
    title: topic.title,
    subtitle: "厨房安全指南",
    href: "/safety",
    keywords: `${topic.title} ${topic.detail}`.toLowerCase(),
  }));

  return [...recipeItems, ...skillItems, ...cardItems, ...pantryItems, ...safetyItems];
}
