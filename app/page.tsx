import { Roadmap } from "@/components/roadmap";
import { challenges, recipes, recipesById, skillsById, stages } from "@/data";

export default function Home() {
  const roadmap = stages.map((stage) => ({
    ...stage,
    challengeId: challenges.find((challenge) => challenge.stageId === stage.id)!.id,
    skills: stage.skillIds.map((id) => {
      const { title, prerequisites, recipeIds } = skillsById.get(id)!;
      return { id, title, prerequisites, recipeTitle: recipesById.get(recipeIds[0])!.title };
    }),
  }));

  return <Roadmap stages={roadmap} recipeIds={recipes.map(({ id }) => id)} />;
}
