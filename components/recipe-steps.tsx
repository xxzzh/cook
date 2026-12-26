"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ImageLightbox } from "@/components/image-lightbox";
import { StepTimer } from "@/components/step-timer";
import type { GuideStep } from "@/data/recipe-guides";
import { tutorialIllustration } from "@/data/tutorials";
import {
  analyzeGuideStep,
  buildPreFireChecklist,
  tokenizeRichStepText,
  type KitchenTermEntry,
} from "@/lib/beginner-guide";
import type { Ingredient } from "@/lib/types";

const STEP_MODE_STORAGE_KEY = "zaotai-step-guide-mode";

function RichStepInlineText({
  text,
  activeTerm,
  onSelectTerm,
}: {
  text: string;
  activeTerm: string | null;
  onSelectTerm: (entry: KitchenTermEntry) => void;
}) {
  const segments = useMemo(() => tokenizeRichStepText(text), [text]);
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.kind === "unit") {
          return (
            <span key={idx} className="unit-annotated">
              {seg.text}
              <span className="unit-inline-hint">（{seg.unitHint}）</span>
            </span>
          );
        }
        if (seg.kind === "term") {
          const isOpen = activeTerm === seg.entry.term;
          return (
            <button
              key={idx}
              type="button"
              className={`glossary-term-btn${isOpen ? " active" : ""}`}
              aria-expanded={isOpen}
              title={`点击查看「${seg.entry.term}」新手解释`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectTerm(seg.entry);
              }}
            >
              {seg.text}
            </button>
          );
        }
        return <span key={idx}>{seg.text}</span>;
      })}
    </>
  );
}

export function RecipeSteps({
  steps,
  ingredients = [],
  tools = [],
}: {
  steps: readonly GuideStep[];
  ingredients?: readonly Ingredient[];
  tools?: readonly string[];
}) {
  const [mode, setMode] = useState<"beginner" | "compact">("beginner");
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [subChecked, setSubChecked] = useState<Record<string, boolean>>({});
  const [preFireDone, setPreFireDone] = useState<Record<string, boolean>>({});
  const [preFireOpen, setPreFireOpen] = useState(true);
  const [openTermByStep, setOpenTermByStep] = useState<Record<number, KitchenTermEntry | null>>({});
  const [zoomed, setZoomed] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STEP_MODE_STORAGE_KEY);
      if (saved === "compact" || saved === "beginner") setMode(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  function switchMode(next: "beginner" | "compact") {
    setMode(next);
    try {
      window.localStorage.setItem(STEP_MODE_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }

  const analyzedSteps = useMemo(
    () => steps.map((step, i) => analyzeGuideStep(step, ingredients, i, steps.length)),
    [steps, ingredients],
  );

  const preFireItems = useMemo(
    () => buildPreFireChecklist(steps, ingredients, tools),
    [steps, ingredients, tools],
  );

  const preFireDoneCount = preFireItems.filter((item) => preFireDone[item.id]).length;
  const allTermsCount = useMemo(
    () => new Set(analyzedSteps.flatMap((a) => a.termsInStep.map((t) => t.term))).size,
    [analyzedSteps],
  );

  const doneCount = Object.values(checked).filter(Boolean).length;
  const keyCount = steps.filter((s) => s.isKeyStep).length;
  const hasSpoonUnits = steps.some((s) => /茶匙|汤匙/.test(s.text));

  function toggleStep(index: number) {
    setChecked((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  function toggleSubAction(stepIdx: number, actIdx: number, totalActs: number) {
    const key = `${stepIdx}-${actIdx}`;
    setSubChecked((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      let allDone = true;
      for (let i = 0; i < totalActs; i++) {
        if (!next[`${stepIdx}-${i}`]) {
          allDone = false;
          break;
        }
      }
      setChecked((prevStep) => ({ ...prevStep, [stepIdx]: allDone }));
      return next;
    });
  }

  function toggleTermForStep(stepIdx: number, entry: KitchenTermEntry) {
    setOpenTermByStep((prev) => ({
      ...prev,
      [stepIdx]: prev[stepIdx]?.term === entry.term ? null : entry,
    }));
  }

  return (
    <div className="guide-steps-wrap">
      <div className="guide-steps-bar beginner-bar">
        <div className="guide-steps-summary-col">
          <span className="guide-steps-summary">
            共 <strong>{steps.length}</strong> 步 · 含 <strong>{keyCount}</strong> 个关键步骤
            {hasSpoonUnits && <span className="guide-unit-legend"> · 1 茶匙 = 5 mL，1 汤匙 = 15 mL</span>}
          </span>
          {mode === "beginner" && allTermsCount > 0 && (
            <small className="beginner-hint-line">
              带虚线的厨房术语（共 {allTermsCount} 个）均可点击查看大白话图解，绝不怕看不懂。
            </small>
          )}
        </div>

        <div className="beginner-mode-controls">
          <div className="pill-options" role="group" aria-label="步骤详略模式">
            <button
              type="button"
              className={mode === "beginner" ? "active" : ""}
              onClick={() => switchMode("beginner")}
            >
              新手保姆模式
            </button>
            <button
              type="button"
              className={mode === "compact" ? "active" : ""}
              onClick={() => switchMode("compact")}
            >
              老手精简
            </button>
          </div>
          <span className="guide-steps-progress-label">
            {doneCount > 0 ? `已完成 ${doneCount}/${steps.length}` : "可逐条打勾防漏步"}
          </span>
        </div>
      </div>

      {/* Mise-en-place Pre-Fire Checklist (Beginner Mode) */}
      {mode === "beginner" && preFireItems.length > 0 && (
        <section className="prefire-card" aria-label="开火前备料检查单">
          <button
            type="button"
            className="prefire-head"
            aria-expanded={preFireOpen}
            onClick={() => setPreFireOpen((v) => !v)}
          >
            <span className="prefire-title-group">
              <Icon name="circleCheck" size={16} />
              <strong>开火前先备齐这些（勾完再点火，绝不手忙脚乱）</strong>
            </span>
            <span className="prefire-progress-pill">
              {preFireDoneCount === preFireItems.length && preFireItems.length > 0
                ? "全部就绪 · 可以开火！"
                : `已就绪 ${preFireDoneCount}/${preFireItems.length}`}
              <Icon name="chevron" size={14} className={preFireOpen ? "rotated" : ""} />
            </span>
          </button>

          {preFireOpen && (
            <ul className="prefire-list">
              {preFireItems.map((item) => {
                const isReady = Boolean(preFireDone[item.id]);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`prefire-item${isReady ? " done" : ""}${item.category === "safety" ? " is-safety" : ""}`}
                      aria-pressed={isReady}
                      onClick={() =>
                        setPreFireDone((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                    >
                      <span className="prefire-box" aria-hidden="true">
                        {isReady && <Icon name="check" size={12} />}
                      </span>
                      <span className="prefire-copy">
                        {item.category === "safety" && <em className="prefire-tag">防翻车</em>}
                        {item.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <ol className="guide-step-list">
        {steps.map((step, index) => {
          const isDone = Boolean(checked[index]);
          const isKey = Boolean(step.isKeyStep);
          const visual = step.visual;
          const isCompactVisual = visual?.size === "compact";
          const isFeaturedVisual = visual?.size === "featured";
          const analyzed = analyzedSteps[index];
          const activeTermEntry = openTermByStep[index] ?? null;

          return (
            <li
              key={`${step.phase}-${index}`}
              className={`guide-step${isKey ? " is-key" : ""}${isDone ? " is-checked" : ""}`}
            >
              <div className="guide-step-rail">
                <button
                  type="button"
                  className={`guide-step-num${isDone ? " checked" : ""}${isKey ? " key" : ""}`}
                  aria-pressed={isDone}
                  aria-label={`标记第 ${index + 1} 步「${step.phase}」${isDone ? "未完成" : "已完成"}`}
                  onClick={() => toggleStep(index)}
                >
                  {isDone ? <Icon name="check" size={14} /> : String(index + 1).padStart(2, "0")}
                </button>
                {index < steps.length - 1 && <span className="guide-step-line" aria-hidden="true" />}
              </div>

              <div className="guide-step-body">
                <div className="guide-step-head">
                  <h3>{step.phase}</h3>
                  {isKey && (
                    <span className="key-step-badge">
                      <Icon name="flame" size={12} />
                      关键步骤{step.keyFocus ? ` · ${step.keyFocus}` : ""}
                    </span>
                  )}
                </div>

                {/* Beginner Mode: Instant-Scan Heat + Step-Specific Ingredients Ribbon */}
                {mode === "beginner" && (
                  <div className="step-glance-ribbon">
                    <span className={`heat-pill tone-${analyzed.heat.tone}`} title={analyzed.heat.detail}>
                      <Icon name={analyzed.heat.tone === "prep" ? "knife" : "flame"} size={12} />
                      <strong>{analyzed.heat.label}</strong>
                      <em>{analyzed.heat.detail}</em>
                    </span>

                    {analyzed.stepIngredients.length > 0 && (
                      <div className="step-ing-inline" aria-label="本步用到的食材与调料">
                        <span className="step-ing-label">本步用料</span>
                        {analyzed.stepIngredients.map((ing) => (
                          <span key={ing.name} className="step-ing-pill">
                            {ing.name} <strong>{ing.amount}</strong>
                            {ing.unitHint && <small>（{ing.unitHint}）</small>}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className={`guide-step-main${isCompactVisual ? " has-compact-visual" : ""}`}>
                  <div className="guide-step-copy">
                    {mode === "beginner" && analyzed.actions.length >= 2 ? (
                      <ul className="atomic-action-list" aria-label="拆解后的逐条动作">
                        {analyzed.actions.map((act, actIdx) => {
                          const actDone = Boolean(subChecked[`${index}-${actIdx}`]) || isDone;
                          return (
                            <li key={actIdx} className={`atomic-action-item${actDone ? " done" : ""}`}>
                              <button
                                type="button"
                                className="atomic-check-btn"
                                aria-pressed={actDone}
                                aria-label={`标记小动作 ${actIdx + 1}`}
                                onClick={() => toggleSubAction(index, actIdx, analyzed.actions.length)}
                              >
                                {actDone ? <Icon name="check" size={11} /> : actIdx + 1}
                              </button>
                              <span className="atomic-action-text">
                                <RichStepInlineText
                                  text={act}
                                  activeTerm={activeTermEntry?.term ?? null}
                                  onSelectTerm={(entry) => toggleTermForStep(index, entry)}
                                />
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="guide-step-text">
                        <RichStepInlineText
                          text={step.text}
                          activeTerm={activeTermEntry?.term ?? null}
                          onSelectTerm={(entry) => toggleTermForStep(index, entry)}
                        />
                      </p>
                    )}

                    {/* Inline Kitchen Glossary Popover Card */}
                    {activeTermEntry && (
                      <div className="glossary-card" role="note" aria-label={`术语解释：${activeTermEntry.term}`}>
                        <div className="glossary-card-head">
                          <strong>
                            <Icon name="book" size={14} /> 什么是「{activeTermEntry.term}」？
                          </strong>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label="关闭术语解释"
                            onClick={() =>
                              setOpenTermByStep((prev) => ({ ...prev, [index]: null }))
                            }
                          >
                            <Icon name="close" size={14} />
                          </button>
                        </div>
                        <p className="glossary-plain">{activeTermEntry.plainMeaning}</p>
                        <div className="glossary-grid">
                          <div>
                            <span>肉眼怎么看</span>
                            <p>{activeTermEntry.visualCue}</p>
                          </div>
                          <div className="trap">
                            <span>新手避坑</span>
                            <p>{activeTermEntry.rookieTrap}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Quick term chips if beginner wants to inspect jargon in this step */}
                    {mode === "beginner" && analyzed.termsInStep.length > 0 && !activeTermEntry && (
                      <div className="step-term-hints">
                        <span>本步术语速懂：</span>
                        {analyzed.termsInStep.map((entry) => (
                          <button
                            key={entry.term}
                            type="button"
                            className="step-term-chip"
                            onClick={() => toggleTermForStep(index, entry)}
                          >
                            {entry.term} ?
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="guide-signal">
                      <Icon name="circleCheck" size={15} />
                      <span>
                        <strong>观察信号</strong>
                        {step.successSignal}
                      </span>
                    </div>

                    {step.tip && (
                      <p className="guide-tip">
                        <Icon name="sparkles" size={13} />
                        <span>{step.tip}</span>
                      </p>
                    )}

                    {step.timerSeconds && <StepTimer seconds={step.timerSeconds} stepNumber={index + 1} />}
                  </div>

                  {isCompactVisual && visual && (
                    <figure className="guide-compact-figure">
                      <button
                        type="button"
                        className="guide-img-btn"
                        aria-label={`放大查看图解：${visual.caption}`}
                        onClick={() =>
                          setZoomed({
                            src: tutorialIllustration(visual.illustration),
                            caption: visual.caption,
                          })
                        }
                      >
                        <Image
                          src={tutorialIllustration(visual.illustration)}
                          alt={visual.caption}
                          width={160}
                          height={120}
                          sizes="160px"
                          loading="lazy"
                        />
                      </button>
                      <figcaption>{visual.caption}</figcaption>
                    </figure>
                  )}
                </div>

                {isFeaturedVisual && visual && (
                  <figure className="guide-featured-figure">
                    <button
                      type="button"
                      className="guide-featured-btn"
                      aria-label={`放大查看关键步骤图解：${visual.caption}`}
                      onClick={() =>
                        setZoomed({
                          src: tutorialIllustration(visual.illustration),
                          caption: visual.caption,
                        })
                      }
                    >
                      <Image
                        src={tutorialIllustration(visual.illustration)}
                        alt={visual.caption}
                        width={640}
                        height={380}
                        sizes="(max-width: 760px) 92vw, 600px"
                        loading="lazy"
                      />
                      {isKey && (
                        <span className="featured-visual-tag">
                          <Icon name="target" size={12} />
                          关键图解 · 点击放大
                        </span>
                      )}
                    </button>
                    <figcaption>{visual.caption}</figcaption>
                  </figure>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {zoomed && (
        <ImageLightbox
          src={zoomed.src}
          alt={zoomed.caption}
          caption={zoomed.caption}
          onClose={() => setZoomed(null)}
        />
      )}
    </div>
  );
}
