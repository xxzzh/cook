import type { Metadata } from "next";
import { KitchenProfile } from "@/components/kitchen-profile";
import { PageHeader } from "@/components/page-ui";
import { orderedSkills, recipeCategoriesById, recipes, stages } from "@/data";
import { getRecipeIllustration } from "@/data/tutorials";

export const metadata: Metadata = {
  title: "我的厨房档案",
  description: "查看 28 天下厨足迹、5 阶段徽章、收藏菜谱与本地 JSON 数据备份恢复。",
};

export default function ProfilePage() {
  const profileRecipes = recipes.map((recipe) => ({
    id: recipe.id,
    title: recipe.title,
    categoryTitle: recipeCategoriesById.get(recipe.categoryId)?.title ?? "家常菜",
    timeMinutes: recipe.timeMinutes,
    difficulty: recipe.difficulty,
    illustration: getRecipeIllustration(recipe.id),
  }));

  const profileStages = stages.map(({ id, level, title, goal, theme, skillIds }) => ({
    id,
    level,
    title,
    goal,
    theme,
    skillIds,
  }));

  return (
    <div className="inner-page">
      <PageHeader
        icon="chart"
        eyebrow="MY KITCHEN ARCHIVE"
        title="我的厨房档案"
        description="回顾做过的每一餐、管理收藏菜谱，并随时导出本地备份。"
        theme="blue"
      />
      <KitchenProfile stages={profileStages} recipes={profileRecipes} totalSkills={orderedSkills.length} />
    </div>
  );
}
