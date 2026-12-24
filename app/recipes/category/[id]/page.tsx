import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecipeCatalogView } from "@/components/recipe-catalog-view";
import { recipeCategories, recipeCategoriesById } from "@/data";
import type { RecipeCategoryId } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => recipeCategories.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: recipeCategoriesById.get((await params).id as RecipeCategoryId)?.title ?? "菜谱分类" };
}

export default async function CategoryPage({ params }: Props) {
  const category = recipeCategoriesById.get((await params).id as RecipeCategoryId);
  if (!category) notFound();
  return <RecipeCatalogView selected={category} />;
}
