import type { Metadata } from "next";
import { Roadmap } from "@/components/roadmap";
import { challenges, recipes, recipesById, skillsById, stages } from "@/data";
import { getSkillIllustration } from "@/data/tutorials";

export const metadata: Metadata = {
  title: "学习路线",
  description: "5 个阶段、21 个炒菜技能关卡与毕业挑战，按顺序轻松进阶。",
};

export default function RoadmapPage() {
  const roadmap = stages.map((stage) => {
    const challenge = challenges.find((item) => item.stageId === stage.id)!;
    return {
      ...stage,
      challengeId: challenge.id,
      challengeTitle: challenge.title,
      skills: stage.skillIds.map((id) => {
        const { title, goal, prerequisites, recipeIds } = skillsById.get(id)!;
        return {
          id,
          title,
          goal,
          prerequisites,
          recipeTitle: recipesById.get(recipeIds[0])!.title,
          illustration: getSkillIllustration(id, recipeIds[0]),
        };
      }),
    };
  });

  return <Roadmap stages={roadmap} recipeIds={recipes.map(({ id }) => id)} />;
}
