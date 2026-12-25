import { RecipeCatalog, type CatalogCategoryItem, type CatalogRecipeItem } from "@/components/recipe-catalog";
import { recipeCategories, recipes, skillsById } from "@/data";
import { getRecipeIllustration } from "@/data/tutorials";
import { getDietaryTags } from "@/lib/meal-planner-engine";
import type { RecipeCategory } from "@/lib/types";

export function buildRecipeCatalogProps(selected: RecipeCategory): {
  selected: CatalogCategoryItem;
  categories: CatalogCategoryItem[];
  recipes: CatalogRecipeItem[];
} {
  const categories: CatalogCategoryItem[] = recipeCategories.map((category) => ({
    ...category,
    count: recipes.filter((r) => r.categoryId === category.id).length,
    coverIllustration: category.coverRecipeId ? getRecipeIllustration(category.coverRecipeId) : undefined,
  }));

  const selectedItem = categories.find((c) => c.id === selected.id) ?? categories[0];

  const items: CatalogRecipeItem[] = recipes.map((recipe) => ({
    id: recipe.id,
    categoryId: recipe.categoryId,
    title: recipe.title,
    skillTitle: skillsById.get(recipe.skillIds[0])?.title ?? "基础练习",
    timeMinutes: recipe.timeMinutes,
    difficulty: recipe.difficulty,
    servings: recipe.servings,
    illustration: getRecipeIllustration(recipe.id),
    ingredientsSummary: recipe.ingredients
      .slice(0, 4)
      .map((i) => i.name)
      .join(" · "),
    tools: recipe.tools,
    dietaryTags: getDietaryTags({
      id: recipe.id,
      title: recipe.title,
      categoryId: recipe.categoryId,
      timeMinutes: recipe.timeMinutes,
      difficulty: recipe.difficulty,
      ingredientNames: recipe.ingredients.map((i) => i.name),
      tools: recipe.tools,
    }),
  }));

  return { selected: selectedItem, categories, recipes: items };
}

export function RecipeCatalogView({ selected }: { selected: RecipeCategory }) {
  const props = buildRecipeCatalogProps(selected);
  return <RecipeCatalog {...props} />;
}
