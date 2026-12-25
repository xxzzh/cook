import { recipes } from "./index";
import { recipeGuidesExpanded } from "./recipe-guides-expanded";
import { recipeGuidesJapanese } from "./recipe-guides-japanese";
import { recipeGuidesPart1, type GuideStep, type StepVisual } from "./recipe-guides-part1";
import { recipeGuidesPart2 } from "./recipe-guides-part2";

export type { GuideStep, StepVisual };

const allGuides: Record<string, readonly GuideStep[]> = {
  ...recipeGuidesPart1,
  ...recipeGuidesPart2,
  ...recipeGuidesJapanese,
  ...recipeGuidesExpanded,
};

for (const recipe of recipes) {
  const guide = allGuides[recipe.id];
  if (!guide || guide.length < 3) {
    throw new Error(`菜谱 ${recipe.id} 缺少完整步骤指南。`);
  }
}

export function getRecipeGuide(recipeId: string): readonly GuideStep[] {
  const guide = allGuides[recipeId];
  if (!guide) throw new Error(`未找到菜谱步骤指南：${recipeId}`);
  return guide;
}
