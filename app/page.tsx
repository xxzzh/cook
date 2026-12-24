import { OverviewHome } from "@/components/overview-home";
import { challenges, recipeCategoriesById, recipes, recipesById, skillsById, stages } from "@/data";
import { getRecipeIllustration, getSkillIllustration } from "@/data/tutorials";

const curatedRecipeIds = ["gongbao-chicken", "teriyaki-chicken", "tomato-pasta", "blanched-choy-sum"] as const;

export default function Home() {
  const overviewStages = stages.map((stage) => {
    const challenge = challenges.find((item) => item.stageId === stage.id)!;
    return {
      id: stage.id,
      level: stage.level,
      title: stage.title,
      goal: stage.goal,
      description: stage.description,
      theme: stage.theme,
      challengeId: challenge.id,
      challengeTitle: challenge.title,
      skills: stage.skillIds.map((id) => {
        const { title, prerequisites, recipeIds } = skillsById.get(id)!;
        return {
          id,
          title,
          prerequisites,
          recipeTitle: recipesById.get(recipeIds[0])!.title,
          illustration: getSkillIllustration(id, recipeIds[0]),
        };
      }),
    };
  });

  const featuredRecipes = curatedRecipeIds
    .map((id) => recipesById.get(id))
    .filter((recipe): recipe is NonNullable<typeof recipe> => Boolean(recipe))
    .map((recipe) => {
      const category = recipeCategoriesById.get(recipe.categoryId)!;
      const skill = skillsById.get(recipe.skillIds[0]);
      return {
        id: recipe.id,
        title: recipe.title,
        categoryTitle: category.title,
        theme: category.theme,
        skillTitle: skill?.title ?? "基础练习",
        timeMinutes: recipe.timeMinutes,
        difficulty: recipe.difficulty,
        illustration: getRecipeIllustration(recipe.id),
      };
    });

  const chineseCount = recipes.filter((r) => r.categoryId === "chinese").length;
  const westernCount = recipes.filter((r) => r.categoryId === "western").length;
  const japaneseCount = recipes.filter((r) => r.categoryId === "japanese").length;

  return (
    <OverviewHome
      stages={overviewStages}
      featuredRecipes={featuredRecipes}
      allRecipeIds={recipes.map(({ id }) => id)}
      chineseCount={chineseCount}
      westernCount={westernCount}
      japaneseCount={japaneseCount}
    />
  );
}
