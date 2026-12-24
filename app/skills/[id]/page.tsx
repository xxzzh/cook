import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { Breadcrumb, Panel, TextList } from "@/components/page-ui";
import { CompletionButton, Prerequisites } from "@/components/recipe-actions";
import { StepPicture } from "@/components/tutorial-pictures";
import { orderedSkills, recipeCategoriesById, recipesById, skillsById, stagesById } from "@/data";
import { skillVerifiedVisuals } from "@/data/skill-visuals";
import { getRecipeIllustration, getSkillIllustration, tutorialIllustration } from "@/data/tutorials";
import { splitStepWithUnitHints } from "@/lib/units";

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
  const verifiedVisuals = skillVerifiedVisuals[skill.id] ?? {};
  const coverSrc = tutorialIllustration(getSkillIllustration(skill.id, skill.recipeIds[0]));

  return (
    <div className="inner-page">
      <Breadcrumb label="学习路线" href="/roadmap" />
      <header className={`recipe-hero-card ${stage.theme}`}>
        <div className="recipe-hero-copy">
          <Link className="stage-number" href={`/roadmap#${stage.id}`}>
            阶段 {stage.level} · {stage.title}
          </Link>
          <h1>{skill.title}</h1>
          <p className="skill-hero-goal">{skill.goal}</p>
          <p className="skill-hero-why">{skill.why}</p>
        </div>
        <div className="recipe-hero-photo">
          <Image src={coverSrc} alt={`${skill.title}练习示意`} fill sizes="(max-width: 800px) 100vw, 340px" priority />
        </div>
      </header>

      <div className="detail-grid">
        <div className="detail-stack">
          <Panel title="练习清单" icon="journal">
            <ol className="drill-list">
              {skill.drills.map((drill, index) => {
                const visual = verifiedVisuals[index];
                const segments = splitStepWithUnitHints(drill);
                return (
                  <li key={drill}>
                    <span>{index + 1}</span>
                    <div>
                      <p>
                        {segments.map((seg, idx) =>
                          seg.unitHint ? (
                            <span key={idx} className="unit-annotated">
                              {seg.text}
                              <span className="unit-inline-hint">（{seg.unitHint}）</span>
                            </span>
                          ) : (
                            <span key={idx}>{seg.text}</span>
                          ),
                        )}
                      </p>
                      {visual && (
                        <StepPicture picture={{ illustration: visual.illustration, alt: visual.caption }} />
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Panel>
          <Panel title="成功标准" icon="circleCheck">
            <TextList items={skill.successCriteria} checked />
          </Panel>
          <Panel title="常见错误" icon="warning">
            <TextList items={skill.commonMistakes} />
          </Panel>
        </div>
        <div className="detail-stack">
          <Panel title="前置技能" icon="layers">
            <Prerequisites skills={skill.prerequisites.map((id) => skillsById.get(id)!)} />
          </Panel>
          <Panel title="练习菜谱" icon="utensils">
            <ul className="link-cards">
              {skill.recipeIds.map((id) => {
                const recipe = recipesById.get(id)!;
                return (
                  <li key={id}>
                    <Link className="recipe-preview-link" href={`/recipes/${id}`}>
                      <Image
                        className="recipe-thumb"
                        width={54}
                        height={46}
                        src={tutorialIllustration(getRecipeIllustration(id))}
                        alt=""
                      />
                      <span>
                        <strong>{recipe.title}</strong>
                        <small>
                          {recipeCategoriesById.get(recipe.categoryId)?.title} · {recipe.timeMinutes} 分钟 ·{" "}
                          {recipe.difficulty}
                        </small>
                      </span>
                      <Icon name="chevron" size={16} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Panel>
          <Panel title="安全提示" icon="shield" className="safety-panel">
            <TextList items={skill.safetyTips} />
            <Link className="text-link" href="/safety">
              打开安全指南
              <Icon name="arrow" size={14} />
            </Link>
          </Panel>
        </div>
      </div>

      <div className="action-bar">
        <CompletionButton type="skill" id={skill.id} />
        {next && (
          <Link className="button outline" href={`/skills/${next.id}`}>
            下一关：{next.title}
            <Icon name="arrow" size={16} />
          </Link>
        )}
      </div>
    </div>
  );
}
