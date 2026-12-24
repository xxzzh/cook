"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { StepTimer } from "@/components/step-timer";
import type { GuideStep } from "@/data/recipe-guides";
import { tutorialIllustration } from "@/data/tutorials";
import { splitStepWithUnitHints } from "@/lib/units";

function StepTextWithUnits({ text }: { text: string }) {
  const segments = splitStepWithUnitHints(text);
  return (
    <p className="guide-step-text">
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
  );
}

export function RecipeSteps({ steps }: { steps: readonly GuideStep[] }) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [zoomed, setZoomed] = useState<{ src: string; caption: string } | null>(null);

  const doneCount = Object.values(checked).filter(Boolean).length;
  const keyCount = steps.filter((s) => s.isKeyStep).length;
  const hasSpoonUnits = steps.some((s) => /茶匙|汤匙/.test(s.text));

  function toggleStep(index: number) {
    setChecked((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  return (
    <div className="guide-steps-wrap">
      <div className="guide-steps-bar">
        <span className="guide-steps-summary">
          共 <strong>{steps.length}</strong> 步 · 含 <strong>{keyCount}</strong> 个关键步骤
          {hasSpoonUnits && <span className="guide-unit-legend"> · 1 茶匙 = 5 mL，1 汤匙 = 15 mL</span>}
        </span>
        <span className="guide-steps-progress-label">
          {doneCount > 0 ? `已勾完成 ${doneCount}/${steps.length}` : "点步骤序号可勾选进度"}
        </span>
      </div>

      <ol className="guide-step-list">
        {steps.map((step, index) => {
          const isDone = Boolean(checked[index]);
          const isKey = Boolean(step.isKeyStep);
          const visual = step.visual;
          const isCompactVisual = visual?.size === "compact";
          const isFeaturedVisual = visual?.size === "featured";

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

                <div className={`guide-step-main${isCompactVisual ? " has-compact-visual" : ""}`}>
                  <div className="guide-step-copy">
                    <StepTextWithUnits text={step.text} />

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
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="图解大图预览"
          onClick={() => setZoomed(null)}
        >
          <div className="lightbox-dialog" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="icon-btn modal-close"
              aria-label="关闭大图"
              onClick={() => setZoomed(null)}
            >
              <Icon name="close" size={18} />
            </button>
            <div className="lightbox-photo">
              <Image src={zoomed.src} alt={zoomed.caption} width={720} height={540} sizes="90vw" />
            </div>
            <p className="lightbox-caption">{zoomed.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}
