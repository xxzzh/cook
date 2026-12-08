import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { Breadcrumb, Panel, TextList } from "@/components/page-ui";
import { CompletionButton, RecipeShoppingButton } from "@/components/recipe-actions";
import { StepTimer } from "@/components/step-timer";
import { StepPicture } from "@/components/tutorial-pictures";
import { TutorialVideo } from "@/components/tutorial-video";
import { recipeCategoriesById, recipes, recipesById, skillsById } from "@/data";
import { getTutorial } from "@/data/tutorials";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => recipes.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: recipesById.get((await params).id)?.title ?? "练习菜谱" };
}

export default async function RecipePage({ params }: Props) {
  const recipe = recipesById.get((await params).id);
  if (!recipe) notFound();
  const skill = skillsById.get(recipe.skillIds[0]);
  const category = recipeCategoriesById.get(recipe.categoryId)!;
  const tutorial = getTutorial("recipe", recipe.id);

  return <div className="container inner-page">
    <div className="recipe-breadcrumbs">
      <Breadcrumb label={category.title} href={`/recipes/category/${category.id}`} />
      {skill && <Link className="breadcrumb" href={`/skills/${skill.id}`}><Icon name="target" size={16} />{skill.title}</Link>}
    </div>
    <header className="lesson-header amber">
      <div><span className="stage-number">练习菜谱</span><h1>{recipe.title}</h1>
        <div className="recipe-meta"><span><Icon name="clock" size={17} />{recipe.timeMinutes} 分钟</span><span><Icon name="utensils" size={17} />{recipe.servings} 人份</span><span><Icon name="sprout" size={17} />{recipe.difficulty}</span></div>
      </div>
      <span className="heading-icon"><Icon name="bowl" size={33} /></span>
    </header>

    <div className="recipe-grid">
      <div className="detail-stack recipe-prep">
        <Panel title="食材" icon="bag"><dl className="ingredient-list">{recipe.ingredients.map(({ name, amount }) => <div key={name}><dt>{name}</dt><dd>{amount}</dd></div>)}</dl>
          <RecipeShoppingButton id={recipe.id} ingredients={recipe.ingredients} />
        </Panel>
        <Panel title="工具" icon="utensils"><ul className="tag-list">{recipe.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul></Panel>
      </div>
      <div className="detail-stack recipe-instructions">
        <Panel title="菜谱视频教程" icon="play"><TutorialVideo tutorial={tutorial} title={recipe.title} /></Panel>
        <Panel title="跟着做" icon="journal">
          <ol className="recipe-steps">{recipe.steps.map((step, index) => <li key={index}>
            <span className="step-number">{index + 1}</span><div><p className="step-text">{step.text}</p>
              <StepPicture picture={tutorial.chapters[index + 1].picture} />
              <div className="signal"><Icon name="circleCheck" size={17} /><p><strong>成功信号</strong>{step.successSignal}</p></div>
              {step.tip && <p className="step-tip">{step.tip}</p>}
              {step.timerSeconds && <StepTimer seconds={step.timerSeconds} stepNumber={index + 1} />}
            </div>
          </li>)}</ol>
        </Panel>
        <Panel title="怎么确认熟了" icon="thermometer"><TextList items={recipe.donenessSignals} checked /></Panel>
        <Panel title="常见错误" icon="warning"><TextList items={recipe.commonMistakes} /></Panel>
        <Panel title="可以怎么换" icon="swap"><dl className="substitutions">{recipe.substitutions.map(({ original, replacement, adjustment }) => <div key={`${original}-${replacement}`}><dt>{original}<Icon name="arrow" size={16} />{replacement}</dt><dd>{adjustment}</dd></div>)}</dl></Panel>
      </div>
    </div>
    <div className="action-bar"><CompletionButton type="recipe" id={recipe.id} /><Link className="button secondary" href={`/reviews?recipe=${encodeURIComponent(recipe.id)}`}><Icon name="journal" size={18} />写复盘</Link></div>
  </div>;
}
