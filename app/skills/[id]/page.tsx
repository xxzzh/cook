import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { Breadcrumb, Panel, TextList } from "@/components/page-ui";
import { CompletionButton, Prerequisites } from "@/components/recipe-actions";
import { StepPicture } from "@/components/tutorial-pictures";
import { TutorialVideo } from "@/components/tutorial-video";
import { orderedSkills, recipeCategoriesById, recipesById, skillsById, stagesById } from "@/data";
import { getTutorial, tutorialIllustration } from "@/data/tutorials";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => orderedSkills.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: skillsById.get((await params).id)?.title ?? "关卡" };
}

export default async function SkillPage({ params }: Props) {
  const skill = skillsById.get((await params).id);
  if (!skill) notFound();
  const stage = stagesById.get(skill.stageId)!;
  const next = orderedSkills[orderedSkills.findIndex(({ id }) => id === skill.id) + 1];
  const tutorial = getTutorial("skill", skill.id);

  return <div className="container inner-page">
    <Breadcrumb />
    <header className={`lesson-header ${stage.theme}`}>
      <div><Link className="stage-number" href={`/#${stage.id}`}>阶段 {stage.level} · {stage.title}</Link><h1>{skill.title}</h1><p>{skill.goal}</p></div>
      <span className="heading-icon"><Icon name="target" size={31} /></span>
    </header>
    <div className="detail-grid">
      <div className="detail-stack">
        <Panel title="关卡视频教程" icon="play"><TutorialVideo tutorial={tutorial} title={skill.title} /></Panel>
        <Panel title="为什么学" icon="target"><p>{skill.why}</p></Panel>
        <Panel title="练习清单" icon="journal"><ol className="drill-list">{skill.drills.map((drill, index) => <li key={drill}><span>{index + 1}</span><div>{drill}<StepPicture picture={tutorial.chapters[index + 1].picture} /></div></li>)}</ol></Panel>
        <Panel title="成功标准" icon="circleCheck"><TextList items={skill.successCriteria} checked /></Panel>
        <Panel title="常见错误" icon="warning"><TextList items={skill.commonMistakes} /></Panel>
      </div>
      <div className="detail-stack">
        <Panel title="前置技能" icon="layers"><Prerequisites skills={skill.prerequisites.map((id) => skillsById.get(id)!)} /></Panel>
        <Panel title="练习菜谱" icon="utensils"><ul className="link-cards">{skill.recipeIds.map((id) => {
          const recipe = recipesById.get(id)!;
          const tutorial = getTutorial("recipe", id);
          return <li key={id}><Link className="recipe-preview-link" href={`/recipes/${id}`}>
            <Image className="recipe-thumb" width={54} height={46} src={tutorialIllustration(tutorial.illustration)} alt="" />
            <span><strong>{recipe.title}</strong><small>{recipeCategoriesById.get(recipe.categoryId)?.title} · {recipe.timeMinutes} 分钟 · {recipe.difficulty}</small></span><Icon name="chevron" size={17} />
          </Link></li>;
        })}</ul></Panel>
        <Panel title="安全提示" icon="shield" className="safety-panel"><TextList items={skill.safetyTips} /><Link className="text-link" href="/safety">打开安全指南<Icon name="arrow" size={15} /></Link></Panel>
      </div>
    </div>
    <div className="action-bar">
      <CompletionButton type="skill" id={skill.id} />
      {next && <Link className="button secondary" href={`/skills/${next.id}`}>下一关<Icon name="arrow" size={18} /></Link>}
    </div>
  </div>;
}
