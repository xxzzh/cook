import type { Metadata } from "next";
import { PageHeader } from "@/components/page-ui";
import { WeeklyPlanner } from "@/components/weekly-planner";
import { recipeCategoriesById, recipes } from "@/data";
import { getRecipeIllustration } from "@/data/tutorials";

export const metadata: Metadata = {
  title: "一周菜单与智能排菜",
  description: "支持减脂餐、控体重、少油清爽、中/西/日菜系偏好等多系列一键智能排菜与自由自选排菜，并自动合并本周采购清单。",
};

export default function PlannerPage() {
  const plannerRecipes = recipes.map((recipe) => ({
    id: recipe.id,
    title: recipe.title,
    categoryId: recipe.categoryId,
    categoryTitle: recipeCategoriesById.get(recipe.categoryId)?.title ?? "家常菜",
    timeMinutes: recipe.timeMinutes,
    difficulty: recipe.difficulty,
    servings: recipe.servings,
    illustration: getRecipeIllustration(recipe.id),
    ingredients: recipe.ingredients,
    tools: recipe.tools,
  }));

  return (
    <div className="inner-page">
      <PageHeader
        icon="calendar"
        eyebrow="WEEKLY MEAL PLANNER"
        title="一周菜单与智能排菜"
        description={`内置 ${recipes.length} 道家常菜 + 你的私房菜：支持减脂餐、控体重、少油与菜系偏好一键智能排一周，也能随时单天换菜或自己手动挑选。`}
        theme="sage"
      />
      <WeeklyPlanner recipes={plannerRecipes} />
    </div>
  );
}
