import type { Metadata } from "next";
import { Suspense } from "react";
import { KitchenTools } from "@/components/kitchen-tools";
import { recipes } from "@/data";

export const metadata: Metadata = {
  title: "厨房工具箱",
  description: "多灶头同步计时器、家常调味比例换算台、菜谱人数缩放与安全中心温度速查。",
};

export default function ToolsPage() {
  const toolRecipes = recipes.map((recipe) => ({
    id: recipe.id,
    title: recipe.title,
    servings: recipe.servings,
    timeMinutes: recipe.timeMinutes,
    ingredients: recipe.ingredients,
  }));

  return (
    <Suspense fallback={<div className="panel muted">正在打开厨房工具箱…</div>}>
      <KitchenTools recipes={toolRecipes} />
    </Suspense>
  );
}
