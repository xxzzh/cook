import type { Metadata } from "next";
import { RecipeCatalog } from "@/components/recipe-catalog";
import { recipeCategories } from "@/data";

export const metadata: Metadata = { title: "菜谱分类" };

export default function RecipesPage() {
  return <RecipeCatalog selected={recipeCategories[0]} />;
}
