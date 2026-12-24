import type { Metadata } from "next";
import { DishChooser } from "@/components/dish-chooser";
import { challenges, recipeCategoriesById, recipes, skillsById } from "@/data";
import { getRecipeIllustration } from "@/data/tutorials";

export const metadata: Metadata = {
  title: "今晚做什么",
  description: "按耗时、菜系、难度与手边食材，30 秒挑出今晚最适合做的一道菜或一桌饭。",
};

export default function ChoosePage() {
  const chooserRecipes = recipes.map((recipe) => ({
    id: recipe.id,
    title: recipe.title,
    categoryId: recipe.categoryId,
    categoryTitle: recipeCategoriesById.get(recipe.categoryId)?.title ?? "家常菜",
    skillTitle: skillsById.get(recipe.skillIds[0])?.title ?? "基础技能",
    timeMinutes: recipe.timeMinutes,
    difficulty: recipe.difficulty,
    servings: recipe.servings,
    illustration: getRecipeIllustration(recipe.id),
    ingredients: recipe.ingredients,
    tools: recipe.tools,
  }));

  const chooserChallenges = challenges.map((challenge) => ({
    id: challenge.id,
    title: challenge.title,
    summary: challenge.summary,
    dishes: [...challenge.dishes],
  }));

  return <DishChooser recipes={chooserRecipes} challenges={chooserChallenges} />;
}
