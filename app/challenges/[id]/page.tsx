import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { Breadcrumb, Panel, TextList } from "@/components/page-ui";
import { Rubric } from "@/components/rubric";
import { TutorialVideo } from "@/components/tutorial-video";
import { challenges, challengesById, recipesById, stagesById } from "@/data";
import { getTutorial, tutorialIllustration } from "@/data/tutorials";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => challenges.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: challengesById.get((await params).id)?.title ?? "毕业挑战" };
}

export default async function ChallengePage({ params }: Props) {
  const challenge = challengesById.get((await params).id);
  if (!challenge) notFound();
  const stage = stagesById.get(challenge.stageId)!;

  return <div className="container inner-page">
    <Breadcrumb label={`阶段 ${stage.level} · ${stage.title}`} href={`/#${stage.id}`} />
    <header className={`lesson-header ${stage.theme}`}><div><span className="stage-number">阶段毕业挑战</span><h1>{challenge.title}</h1><p>{challenge.summary}</p></div><span className="heading-icon"><Icon name="trophy" size={30} /></span></header>
    <div className="detail-stack">
      <Panel title="一荤一素一汤" icon="utensils"><ul className="challenge-dishes">{challenge.dishes.map(({ role, recipeId }) => {
        const recipe = recipesById.get(recipeId)!;
        const tutorial = getTutorial("recipe", recipeId);
        return <li key={role}><Link href={`/recipes/${recipeId}`}>
          <Image className="challenge-dish-photo" width={280} height={130} src={tutorialIllustration(tutorial.illustration)} alt="" />
          <span className="stage-number">{role}</span><strong>{recipe.title}</strong><small>{recipe.timeMinutes} 分钟 · {recipe.difficulty}</small>
        </Link></li>;
      })}</ul></Panel>
      <div className="detail-grid">
        <div className="detail-stack">
          <Panel title="挑战视频教程" icon="play"><TutorialVideo tutorial={getTutorial("challenge", challenge.id)} title={challenge.title} pictures /></Panel>
          <Panel title="建议顺序" icon="map"><ol className="drill-list">{challenge.cookingOrder.map((item, index) => <li key={item}><span>{index + 1}</span>{item}</li>)}</ol></Panel>
          <Panel title="复盘问题" icon="journal"><TextList items={challenge.reviewQuestions} /><Link className="subtle-button text-link" href={`/reviews?recipe=${encodeURIComponent(challenge.dishes[0].recipeId)}`}>打开复盘记录<Icon name="arrow" size={17} /></Link></Panel>
        </div>
        <Panel title="挑战评分表" icon="target"><Rubric key={challenge.id} items={challenge.rubric} /></Panel>
      </div>
    </div>
  </div>;
}
