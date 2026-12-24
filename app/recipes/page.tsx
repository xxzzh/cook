import type { Metadata } from "next";
import { RecipeCatalogView } from "@/components/recipe-catalog-view";
import { recipeCategories } from "@/data";

export const metadata: Metadata = { title: "菜谱分类" };

export default function RecipesPage() {
  return <RecipeCatalogView selected={recipeCategories[0]} />;
}
