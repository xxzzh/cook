import { challenges } from "./challenges";
import { recipeCategories } from "./recipe-categories";
import { cookingRecipes } from "./recipes-cooking";
import { expandedChineseRecipes, expandedJapaneseRecipes, expandedWesternRecipes } from "./recipes-expanded";
import { foundationRecipes } from "./recipes-foundation";
import { japaneseRecipes } from "./recipes-japanese";
import { mealRecipes } from "./recipes-meal";
import { traditionalRecipes } from "./recipes-traditional";
import { westernRecipes } from "./recipes-western";
import { skills } from "./skills";
import { stages } from "./stages";
import type { Challenge, Recipe, Skill, Stage } from "@/lib/types";

// 柠檬汁焯西兰花使用柠檬汁与橄榄油调味，归入西餐日常更合理。
const westernOverrideIds = new Set<string>(["lemon-broccoli"]);

const recipes: readonly Recipe[] = [
  ...[...traditionalRecipes, ...foundationRecipes, ...cookingRecipes, ...mealRecipes, ...expandedChineseRecipes].map((recipe) => ({
    ...recipe,
    categoryId: westernOverrideIds.has(recipe.id) ? ("western" as const) : ("chinese" as const),
  })),
  ...[...westernRecipes, ...expandedWesternRecipes].map((recipe) => ({ ...recipe, categoryId: "western" as const })),
  ...[...japaneseRecipes, ...expandedJapaneseRecipes].map((recipe) => ({ ...recipe, categoryId: "japanese" as const })),
];

function indexById<T extends { id: string }>(items: readonly T[]) {
  const index = new Map(items.map((item) => [item.id, item]));
  if (index.size !== items.length) throw new Error("课程数据中存在重复 ID。");
  return index;
}

const recipesById = indexById<Recipe>(recipes);
const recipeCategoriesById = indexById(recipeCategories);
const skillsById = indexById<Skill>(skills);
const stagesById = indexById<Stage>(stages);
const challengesById = indexById<Challenge>(challenges);

function assertCourse(valid: unknown, message: string): asserts valid {
  if (!valid) throw new Error(`课程数据校验失败：${message}`);
}

const orderedIds = stages.flatMap((stage) => stage.skillIds);
assertCourse(orderedIds.length === skills.length && new Set(orderedIds).size === skills.length, "技能顺序有遗漏或重复。");

for (const category of recipeCategories) {
  if (category.coverRecipeId) {
    assertCourse(recipesById.get(category.coverRecipeId)?.categoryId === category.id, `${category.id} 的封面菜谱应归属本分类。`);
  }
}

for (const stage of stages) {
  assertCourse(stage.skillIds.length >= 3 && stage.skillIds.length <= 5, `${stage.id} 需要 3–5 个技能。`);
  assertCourse(stage.skillIds.every((id) => skillsById.get(id)?.stageId === stage.id), `${stage.id} 的技能归属有误。`);
  assertCourse(challenges.filter((challenge) => challenge.stageId === stage.id).length === 1, `${stage.id} 需要一个毕业挑战。`);
}

for (const skill of skills) {
  assertCourse(skill.recipeIds.length >= 1 && skill.recipeIds.length <= 2, `${skill.id} 需要 1–2 道练习菜。`);
  assertCourse(skill.prerequisites.every((id) => {
    const position = orderedIds.indexOf(id);
    return position >= 0 && position < orderedIds.indexOf(skill.id);
  }), `${skill.id} 的前置技能应在本关之前。`);
  assertCourse(skill.recipeIds.every((id) => recipesById.get(id)?.skillIds.includes(skill.id)), `${skill.id} 的菜谱关联有误。`);
}

for (const recipe of recipes) {
  assertCourse(recipeCategoriesById.has(recipe.categoryId), `${recipe.id} 未关联有效菜谱分类。`);
  assertCourse(recipe.skillIds.length && recipe.skillIds.every((id) => skillsById.has(id)), `${recipe.id} 的技能关联有误。`);
  assertCourse(recipe.steps.length && recipe.steps.length <= 8 && recipe.steps.every(({ text, successSignal, timerSeconds }) =>
    text.trim() && successSignal.trim() && (timerSeconds === undefined || (Number.isInteger(timerSeconds) && timerSeconds > 0))), `${recipe.id} 的步骤、成功信号或计时有误。`);
  assertCourse(recipe.ingredients.length && recipe.ingredients.every(({ name, amount }) => name.trim() && amount.trim()) &&
    new Set(recipe.ingredients.map(({ name }) => name)).size === recipe.ingredients.length, `${recipe.id} 的食材或用量有误。`);
  assertCourse(recipe.tools.length && recipe.donenessSignals.length && recipe.commonMistakes.length >= 3 && recipe.substitutions.length >= 2, `${recipe.id} 缺少工具、熟度、易错点或替代食材。`);
}

for (const challenge of challenges) {
  assertCourse(stagesById.has(challenge.stageId), `${challenge.id} 未关联有效阶段。`);
  assertCourse(challenge.dishes.length === 3 && new Set(challenge.dishes.map(({ role }) => role)).size === 3 &&
    challenge.dishes.every(({ recipeId }) => recipesById.has(recipeId)), `${challenge.id} 需要一荤一素一汤。`);
  assertCourse(challenge.rubric.length && challenge.rubric.every(({ points }) => Number.isInteger(points) && points > 0) &&
    challenge.reviewQuestions.length, `${challenge.id} 缺少有效评分项或复盘问题。`);
}

const orderedSkills = orderedIds.map((id) => skillsById.get(id)!);

export { challenges, challengesById, orderedSkills, recipeCategories, recipeCategoriesById, recipes, recipesById, skillsById, stages, stagesById };
