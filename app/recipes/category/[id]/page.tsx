import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecipeCatalog } from "@/components/recipe-catalog";
import { recipeCategories, recipeCategoriesById } from "@/data";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => recipeCategories.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: recipeCategoriesById.get((await params).id)?.title ?? "菜谱分类" };
}

export default async function CategoryPage({ params }: Props) {
  const category = recipeCategoriesById.get((await params).id);
  if (!category) notFound();
  return <RecipeCatalog selected={category} />;
}
