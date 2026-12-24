"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { GoalRing } from "@/components/goal-ring";
import { Icon, type IconName } from "@/components/icon";
import { tutorialIllustration } from "@/data/tutorials";
import { useKitchen } from "@/lib/storage";
import type { Stage } from "@/lib/types";

type RoadmapSkill = {
  id: string;
  title: string;
  goal: string;
  prerequisites: readonly string[];
  recipeTitle: string;
  illustration: string;
};

type RoadmapStage = Omit<Stage, "skillIds"> & {
  skills: RoadmapSkill[];
  challengeId: string;
  challengeTitle: string;
};

const stageIcons: IconName[] = ["shield", "knife", "flame", "pot", "trophy"];

export function Roadmap({ stages, recipeIds }: { stages: RoadmapStage[]; recipeIds: readonly string[] }) {
  const {
    state: { progress },
    ready,
    resetProgress,
  } = useKitchen();

  const [selectedStage, setSelectedStage] = useState<string>("all");
  const [confirmReset, setConfirmReset] = useState(false);
  const [status, setStatus] = useState("");

  const skills = stages.flatMap((stage) => stage.skills);
  const completed = new Set(progress.completedSkillIds);
  const completedRecipes = new Set(progress.completedRecipeIds);
  const completedCount = skills.filter((skill) => completed.has(skill.id)).length;
  const recipeCount = recipeIds.filter((id) => completedRecipes.has(id)).length;
  const next = skills.find(
    (skill) => !completed.has(skill.id) && skill.prerequisites.every((id) => completed.has(id)),
  );
  const percent = Math.round((completedCount / skills.length) * 100);

  const visibleStages = selectedStage === "all" ? stages : stages.filter((s) => s.id === selectedStage);

  return (
    <div className="roadmap-page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">FROM FIRST FLAME TO FULL MEAL</span>
          <h1>
            从安全开火，走到一荤一素一汤<span className="heading-dot">。</span>
          </h1>
          <p>
            {stages.length} 个阶段 · {skills.length} 个技能关卡 · {recipeIds.length} 道配套菜谱，每关都配有核验分步图解、安全提示与观察信号。
          </p>
        </div>
        <Link className="button outline" href="/recipes">
          <Icon name="utensils" size={16} />
          按菜系找菜
        </Link>
      </div>

      <div className="filter-bar">
        <div className="filter-tabs" role="tablist" aria-label="按阶段筛选">
          <button
            type="button"
            role="tab"
            aria-selected={selectedStage === "all"}
            className={selectedStage === "all" ? "active" : ""}
            onClick={() => setSelectedStage("all")}
          >
            全部阶段 ({stages.length})
          </button>
          {stages.map((stage) => (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={selectedStage === stage.id}
              className={selectedStage === stage.id ? "active" : ""}
              onClick={() => setSelectedStage(stage.id)}
            >
              L{stage.level} {stage.title}
            </button>
          ))}
        </div>
      </div>

      <div className="roadmap-grid" id="roadmap">
        <div className="stage-stack">
          {visibleStages.map((stage) => {
            const done = stage.skills.filter((skill) => completed.has(skill.id)).length;
            const stagePercent = Math.round((done / stage.skills.length) * 100);
            const allStageDone = done === stage.skills.length;
            return (
              <section
                className={`stage-card ${stage.theme}`}
                key={stage.id}
                id={stage.id}
                aria-labelledby={`${stage.id}-title`}
              >
                <div className="stage-head">
                  <span className="stage-icon">
                    <Icon name={stageIcons[stage.level] ?? "map"} size={23} />
                  </span>
                  <div className="stage-copy">
                    <span className="stage-number">
                      L{stage.level} · 阶段 {stage.level}
                    </span>
                    <h2 id={`${stage.id}-title`}>{stage.title}</h2>
                    <p>{stage.description}</p>
                  </div>
                  <div className="stage-head-meta">
                    <span className={`stage-count${allStageDone ? " complete" : ""}`} title="本阶段已完成关卡">
                      {allStageDone ? "已通关" : `${done} / ${stage.skills.length}`}
                    </span>
                    <span className="stage-pct">{stagePercent}%</span>
                  </div>
                </div>

                <ol className="skill-list">
                  {stage.skills.map((skill, index) => {
                    const isNext = skill.id === next?.id;
                    const isDone = completed.has(skill.id);
                    return (
                      <li key={skill.id}>
                        <Link
                          href={`/skills/${skill.id}`}
                          className={`skill-link${isNext ? " recommended" : ""}${isDone ? " is-done" : ""}`}
                        >
                          <span className="skill-photo">
                            <Image src={tutorialIllustration(skill.illustration)} alt="" fill sizes="56px" />
                            <span className={`skill-index${isDone ? " complete" : ""}`}>
                              {isDone ? (
                                <>
                                  <Icon name="check" size={12} />
                                  <span className="sr-only">已完成</span>
                                </>
                              ) : (
                                `${index + 1}`.padStart(2, "0")
                              )}
                            </span>
                          </span>
                          <span className="skill-title">
                            <strong>{skill.title}</strong>
                            <span>练习菜：{skill.recipeTitle}</span>
                          </span>
                          {isNext && <span className="next-label">下一关</span>}
                          <Icon name="chevron" size={15} className="skill-chevron" />
                        </Link>
                      </li>
                    );
                  })}
                </ol>

                <Link className="stage-challenge" href={`/challenges/${stage.challengeId}`}>
                  <Icon name="trophy" size={18} />
                  <span>
                    <strong>阶段毕业挑战</strong> · {stage.challengeTitle}
                  </span>
                  <Icon name="arrow" size={15} />
                </Link>
              </section>
            );
          })}
        </div>

        <aside className="roadmap-sidebar" aria-label="我的学习概况">
          <section className="panel progress-card">
            <h3>
              <span className="progress-icon">
                <Icon name="chart" size={18} />
              </span>
              我的学习进度
            </h3>
            <div className="sidebar-ring-box">
              <GoalRing percent={percent} label="技能进度" accent="#4d6d56" />
              <div className="progress-totals">
                <div>
                  <strong>
                    {completedCount}
                    <span>/{skills.length}</span>
                  </strong>
                  <small>技能关卡</small>
                </div>
                <div>
                  <strong>
                    {recipeCount}
                    <span>/{recipeIds.length}</span>
                  </strong>
                  <small>练习菜谱</small>
                </div>
              </div>
            </div>

            {next ? (
              <Link className="next-link" href={`/skills/${next.id}`}>
                <span>
                  <small>推荐下一关</small>
                  <strong>{next.title}</strong>
                </span>
                <Icon name="arrow" size={16} />
              </Link>
            ) : (
              <p className="completion-message">
                <Icon name="circleCheck" size={18} />
                所有 21 个技能关卡已完成！
              </p>
            )}

            {confirmReset ? (
              <div className="reset-prompt">
                <p>清空技能和菜谱完成状态？复盘和购物清单会保留。</p>
                <div className="row-actions">
                  <button
                    type="button"
                    className="button danger"
                    onClick={() => {
                      if (resetProgress()) {
                        setConfirmReset(false);
                        setStatus("学习进度已重置。");
                      }
                    }}
                  >
                    确认重置
                  </button>
                  <button type="button" className="button secondary" onClick={() => setConfirmReset(false)}>
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="subtle-button"
                disabled={!ready || (!completedCount && !recipeCount)}
                onClick={() => {
                  setStatus("");
                  setConfirmReset(true);
                }}
              >
                <Icon name="reset" size={14} />
                重置进度
              </button>
            )}
            <p className="inline-status" role="status">
              {status}
            </p>
          </section>

          <Link href="/safety" className="safety-card">
            <span className="safety-card-icon">
              <Icon name="shield" size={20} />
            </span>
            <span>
              <strong>开火前，先看安全指南</strong>
              <small>防油溅、生熟分开、油锅起火应对</small>
            </span>
            <Icon name="chevron" size={15} />
          </Link>

          <Link href="/choose" className="gentle-side-card">
            <span className="gentle-side-icon">
              <Icon name="compass" size={20} />
            </span>
            <span>
              <strong>想先直接炒一道菜？</strong>
              <small>30 秒挑出今晚最顺手的家常菜</small>
            </span>
            <Icon name="chevron" size={15} />
          </Link>
        </aside>
      </div>
    </div>
  );
}
