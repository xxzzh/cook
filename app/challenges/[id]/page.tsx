import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { MultiDishCookTrigger } from "@/components/multi-dish-cook-mode";
import { Breadcrumb, Panel, TextList } from "@/components/page-ui";
import { Rubric } from "@/components/rubric";
import { challenges, challengesById, recipesById, stagesById } from "@/data";
import { getRecipeIllustration, tutorialIllustration } from "@/data/tutorials";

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

  return (
    <div className="inner-page">
      <Breadcrumb label={`阶段 ${stage.level} · ${stage.title}`} href={`/roadmap#${stage.id}`} />
      <header className={`lesson-header ${stage.theme}`}>
        <div>
          <span className="stage-number">阶段毕业挑战</span>
          <h1>{challenge.title}</h1>
          <p>{challenge.summary}</p>
          <div style={{ marginTop: 14 }}>
            <MultiDishCookTrigger
              variant="dark"
              label="开启一桌三菜并行统筹模式"
              recipeIds={challenge.dishes.map((d) => d.recipeId)}
            />
          </div>
        </div>
        <span className="heading-icon">
          <Icon name="trophy" size={28} />
        </span>
      </header>
      <div className="detail-stack">
        <Panel title="一桌三菜搭配" icon="utensils">
          <ul className="challenge-dishes">
            {challenge.dishes.map(({ role, recipeId }) => {
              const recipe = recipesById.get(recipeId)!;
              const displayRole = recipeId === "fried-egg" && role === "荤菜" ? "主菜（蛋类）" : role;
              return (
                <li key={role}>
                  <Link href={`/recipes/${recipeId}`}>
                    <Image
                      className="challenge-dish-photo"
                      width={280}
                      height={150}
                      src={tutorialIllustration(getRecipeIllustration(recipeId))}
                      alt={recipe.title}
                    />
                    <span className="stage-number">{displayRole}</span>
                    <strong>{recipe.title}</strong>
                    <small>
                      {recipe.timeMinutes} 分钟 · {recipe.difficulty}
                    </small>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
        <div className="detail-grid">
          <div className="detail-stack">
            <Panel title="建议出菜顺序" icon="map">
              <ol className="drill-list">
                {challenge.cookingOrder.map((item, index) => (
                  <li key={item}>
                    <span>{index + 1}</span>
                    <div>{item}</div>
                  </li>
                ))}
              </ol>
            </Panel>
            <Panel title="复盘问题" icon="journal">
              <TextList items={challenge.reviewQuestions} />
              <Link
                className="subtle-button text-link"
                href={`/reviews?recipe=${encodeURIComponent(challenge.dishes[0].recipeId)}`}
              >
                打开复盘记录
                <Icon name="arrow" size={15} />
              </Link>
            </Panel>
          </div>
          <Panel title="挑战评分表" icon="target">
            <Rubric key={challenge.id} items={challenge.rubric} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
