"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { tutorialIllustration } from "@/data/tutorials";
import { useKitchen } from "@/lib/storage";
import type { Stage } from "@/lib/types";

type RoadmapSkill = { id: string; title: string; prerequisites: readonly string[]; recipeTitle: string; illustration: string };
type RoadmapStage = Omit<Stage, "skillIds"> & { skills: RoadmapSkill[]; challengeId: string };

const stageIcons: IconName[] = ["shield", "knife", "flame", "pot", "trophy"];

export function Roadmap({ stages, recipeIds }: { stages: RoadmapStage[]; recipeIds: readonly string[] }) {
  const { state: { progress }, ready, resetProgress } = useKitchen();
  const [confirmReset, setConfirmReset] = useState(false);
  const [status, setStatus] = useState("");
  const skills = stages.flatMap((stage) => stage.skills);
  const completed = new Set(progress.completedSkillIds);
  const completedRecipes = new Set(progress.completedRecipeIds);
  const completedCount = skills.filter((skill) => completed.has(skill.id)).length;
  const recipeCount = recipeIds.filter((id) => completedRecipes.has(id)).length;
  const next = skills.find((skill) => !completed.has(skill.id) && skill.prerequisites.every((id) => completed.has(id)));
  const percent = Math.round(completedCount / skills.length * 100);

  return <div className="container home">
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <div className="hero-label"><Icon name="flame" size={17} />小白的第一堂炒菜课</div>
        <h1 id="hero-title">从零开始，<br /><span>把菜炒好。</span></h1>
        <p>每关练好一个动作，从第一次安全开火，到独立做出一荤一素一汤。</p>
        <Link className="button primary hero-button" href={next ? `/skills/${next.id}` : "/#roadmap"}>
          {completedCount === 0 ? "开始第一关" : next ? "继续学习" : "回顾学习路线"}<Icon name="arrow" size={19} />
        </Link>
      </div>
      <div className="hero-photo"><Image src={`${process.env.NEXT_PUBLIC_BASE_PATH}/stir-fry.webp`} alt="铁锅里的彩椒、甜豆和鸡肉" fill sizes="(max-width: 700px) 100vw, 610px" preload /></div>
    </section>

    <section id="roadmap" className="roadmap" aria-labelledby="roadmap-title">
      <div className="roadmap-heading">
        <div><h2 id="roadmap-title">学习路线</h2><p>{stages.length} 个阶段 · {skills.length} 个技能 · 分步图解与视频</p></div>
        <Link className="button secondary catalog-trigger" href="/recipes"><Icon name="utensils" size={17} />按菜系找菜</Link>
      </div>

      <div className="roadmap-grid">
        <div className="stage-stack">
          {stages.map((stage) => {
            const done = stage.skills.filter((skill) => completed.has(skill.id)).length;
            return <section className={`stage-card ${stage.theme}`} key={stage.id} id={stage.id} aria-labelledby={`${stage.id}-title`}>
              <div className="stage-head">
                <span className="stage-icon"><Icon name={stageIcons[stage.level] ?? "map"} size={25} /></span>
                <div className="stage-copy"><span className="stage-number">阶段 {stage.level}</span><h3 id={`${stage.id}-title`}>{stage.title}</h3><p>{stage.description}</p></div>
                <span className="stage-count" title="本阶段已完成关卡">{done}/{stage.skills.length}</span>
              </div>
              <ol className="skill-list">
                {stage.skills.map((skill, index) => {
                  const isNext = skill.id === next?.id;
                  const isDone = completed.has(skill.id);
                  return <li key={skill.id}><Link href={`/skills/${skill.id}`} className={`skill-link${isNext ? " recommended" : ""}`}>
                    <span className="skill-photo">
                      <Image src={tutorialIllustration(skill.illustration)} alt="" fill sizes="48px" />
                      <span className={`skill-index${isDone ? " complete" : ""}`}>{isDone ? <><Icon name="check" size={13} /><span className="sr-only">已完成</span></> : `${index + 1}`.padStart(2, "0")}</span>
                    </span>
                    <span className="skill-title"><strong>{skill.title}</strong><span>{skill.recipeTitle}</span></span>
                    {isNext && <span className="next-label">下一关</span>}
                    <Icon name="chevron" size={16} className="skill-chevron" />
                  </Link></li>;
                })}
              </ol>
              <Link className="stage-challenge" href={`/challenges/${stage.challengeId}`}><Icon name="trophy" size={19} /><span>阶段毕业挑战</span><Icon name="arrow" size={16} /></Link>
            </section>;
          })}
        </div>

        <aside className="roadmap-sidebar" aria-label="我的学习概况">
          <section className="panel progress-card">
            <h3><span className="progress-icon"><Icon name="chart" size={20} /></span>我的进度</h3>
            <div className="progress-head"><span>技能完成度</span><strong>{percent}%</strong></div>
            <progress className="progress-bar" aria-label="已完成技能" value={completedCount} max={skills.length} />
            <div className="progress-totals"><div><strong>{completedCount}<span>/{skills.length}</span></strong><small>技能关卡</small></div><div><strong>{recipeCount}<span>/{recipeIds.length}</span></strong><small>练习菜谱</small></div></div>
            {next ? <Link className="next-link" href={`/skills/${next.id}`}><span>接下来练习<strong>{next.title}</strong></span><Icon name="arrow" size={18} /></Link> : <p className="completion-message"><Icon name="circleCheck" size={18} />所有技能已完成</p>}
            {confirmReset ? <div className="reset-prompt"><p>清空技能和菜谱完成状态？复盘和购物清单会保留。</p><div className="row-actions">
              <button type="button" className="button danger" onClick={() => { if (resetProgress()) { setConfirmReset(false); setStatus("学习进度已重置。"); } }}>确认重置</button>
              <button type="button" className="button secondary" onClick={() => setConfirmReset(false)}>取消</button>
            </div></div> : <button type="button" className="subtle-button" disabled={!ready || (!completedCount && !recipeCount)} onClick={() => { setStatus(""); setConfirmReset(true); }}><Icon name="reset" size={15} />重置进度</button>}
            <p className="inline-status" role="status">{status}</p>
          </section>
          <Link href="/safety" className="safety-card"><span className="safety-card-icon"><Icon name="shield" size={21} /></span><span><strong>开火前，先看安全指南</strong><small>防油溅、生熟分开与起火应对</small></span><Icon name="chevron" size={16} /></Link>
        </aside>
      </div>
    </section>
  </div>;
}
