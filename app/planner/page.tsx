import type { Metadata } from "next";
import { PageHeader } from "@/components/page-ui";
import { WeeklyPlanner } from "@/components/weekly-planner";
import { recipeCategoriesById, recipes } from "@/data";
import { getRecipeIllustration } from "@/data/tutorials";

export const metadata: Metadata = {
  title: "一周菜单计划",
  description: "安排周一到周日三餐，支持一键套用模板并汇总整周食材到购物清单。",
};

export default function PlannerPage() {
  const plannerRecipes = recipes.map((recipe) => ({
    id: recipe.id,
    title: recipe.title,
    categoryTitle: recipeCategoriesById.get(recipe.categoryId)?.title ?? "家常菜",
    timeMinutes: recipe.timeMinutes,
    difficulty: recipe.difficulty,
    illustration: getRecipeIllustration(recipe.id),
    ingredients: recipe.ingredients,
  }));

  return (
    <div className="inner-page">
      <PageHeader
        icon="map"
        eyebrow="WEEKLY MEAL PLANNER"
        title="一周买菜与菜单计划"
        description="提前排好本周想做的菜，一键汇总所有食材到购物清单，按超市分区买一次搞定一周。"
        theme="sage"
      />
      <WeeklyPlanner recipes={plannerRecipes} />
    </div>
  );
}
