import type { Metadata } from "next";
import { CollectionsView, type CollectionRecipeCard } from "@/components/collections-view";
import { PageHeader } from "@/components/page-ui";
import { recipeCategoriesById, recipes } from "@/data";
import { recipeCollections } from "@/data/collections";
import { getRecipeIllustration } from "@/data/tutorials";

export const metadata: Metadata = {
  title: "生活场景专题",
  description: "按真实下厨场景精选菜谱：下班 15 分钟快手菜、租房少油烟清爽餐、高蛋白减脂轻食与周末露一手硬菜。",
};

export default function CollectionsPage() {
  const recipeMap: Record<string, CollectionRecipeCard> = {};
  for (const r of recipes) {
    recipeMap[r.id] = {
      id: r.id,
      title: r.title,
      categoryTitle: recipeCategoriesById.get(r.categoryId)?.title ?? "",
      timeMinutes: r.timeMinutes,
      difficulty: r.difficulty,
      illustration: getRecipeIllustration(r.id),
      ingredients: r.ingredients,
      tools: r.tools,
    };
  }

  return (
    <div className="inner-page">
      <PageHeader
        icon="sparkles"
        eyebrow="CURATED SCENARIOS"
        title="场景专题菜谱"
        description="不用在几十道菜里犹豫——按今天下班累不累、厨房油烟大不大、想控油还是露一手，直接挑最合拍的组合。"
      />
      <CollectionsView collections={recipeCollections} recipeMap={recipeMap} />
    </div>
  );
}
