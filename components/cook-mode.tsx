"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { ImageLightbox } from "@/components/image-lightbox";
import { ShareCardButton } from "@/components/share-card";
import { StepTimer } from "@/components/step-timer";
import type { GuideStep } from "@/data/recipe-guides";
import { rescueCases, rescueCategories } from "@/data/rescue-guide";
import { tutorialIllustration } from "@/data/tutorials";
import { useKitchen } from "@/lib/storage";
import type { Ingredient } from "@/lib/types";
import { explainIngredientUnit, splitStepWithUnitHints } from "@/lib/units";

type WakeLockSentinelLike = {
  release: () => Promise<void>;
};

export function CookModeTrigger({
  recipeId,
  title,
  ingredients,
  steps,
  variant = "hero",
  categoryTitle = "私房家常",
  timeMinutes = 15,
  difficulty = "家常",
  coverSrc,
}: {
  recipeId: string;
  title: string;
  ingredients: readonly Ingredient[];
  steps: readonly GuideStep[];
  variant?: "hero" | "subtle";
  categoryTitle?: string;
  timeMinutes?: number;
  difficulty?: string;
  coverSrc?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={variant === "hero" ? "button dark cook-mode-launch" : "button outline small"}
        onClick={() => setOpen(true)}
      >
        <Icon name="play" size={14} />
        开始跟着做（专注模式）
      </button>

      {open && (
        <CookModeOverlay
          recipeId={recipeId}
          title={title}
          ingredients={ingredients}
          steps={steps}
          categoryTitle={categoryTitle}
          timeMinutes={timeMinutes}
          difficulty={difficulty}
          coverSrc={coverSrc}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function CookModeOverlay({
  recipeId,
  title,
  ingredients,
  steps,
  categoryTitle,
  timeMinutes,
  difficulty,
  coverSrc,
  onClose,
}: {
  recipeId: string;
  title: string;
  ingredients: readonly Ingredient[];
  steps: readonly GuideStep[];
  categoryTitle: string;
  timeMinutes: number;
  difficulty: string;
  coverSrc?: string;
  onClose: () => void;
}) {
  const {
    state: { progress },
    toggleCompletion,
    ready,
  } = useKitchen();

  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showIngredients, setShowIngredients] = useState(false);
  const [showRescue, setShowRescue] = useState(false);
  const [zoomedVisual, setZoomedVisual] = useState<{ src: string; caption: string } | null>(null);
  const [wakeSupported, setWakeSupported] = useState(false);
  const [wakeActive, setWakeActive] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const isCompleted = progress.completedRecipeIds.includes(recipeId);
  const currentStep = steps[stepIndex];
  const progressPercent = finished ? 100 : Math.round(((stepIndex + 1) / steps.length) * 100);

  // Lock page scrolling while Cook Mode is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Keyboard shortcuts: Left / Right / Esc
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (showIngredients) {
          setShowIngredients(false);
        } else if (showRescue) {
          setShowRescue(false);
        } else {
          onClose();
        }
      } else if (!finished && !showIngredients && !showRescue && event.key === "ArrowRight") {
        if (stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
      } else if (!finished && !showIngredients && !showRescue && event.key === "ArrowLeft") {
        if (stepIndex > 0) setStepIndex((i) => i - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepIndex, steps.length, finished, showIngredients, showRescue, onClose]);

  // Screen Wake Lock API (auto-enable if supported, release cleanly on unmount)
  async function enableWakeLock() {
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
      };
      if (!nav.wakeLock) return;
      const sentinel = await nav.wakeLock.request("screen");
      wakeLockRef.current = sentinel;
      setWakeActive(true);
    } catch {
      setWakeActive(false);
    }
  }

  async function releaseWakeLock() {
    try {
      await wakeLockRef.current?.release();
    } catch {
      // Ignore release errors
    } finally {
      wakeLockRef.current = null;
      setWakeActive(false);
    }
  }

  useEffect(() => {
    const supported = typeof navigator !== "undefined" && "wakeLock" in navigator;
    setWakeSupported(supported);
    if (supported) {
      void enableWakeLock();
    }
    return () => {
      void releaseWakeLock();
    };
  }, []);

  function handleFinishDish() {
    if (ready && !isCompleted) {
      toggleCompletion("recipe", recipeId);
    }
    setFinished(true);
  }

  const segments = splitStepWithUnitHints(currentStep.text);

  return (
    <div className="cook-mode-overlay" role="dialog" aria-modal="true" aria-label={`${title} 灶台专注模式`}>
      <header className="cook-mode-header">
        <div className="cook-mode-title">
          <span className="cook-mode-pill">灶台专注模式</span>
          <strong>{title}</strong>
        </div>

        <div className="cook-mode-controls">
          {wakeSupported && (
            <button
              type="button"
              className={`cook-ctrl-btn${wakeActive ? " active" : ""}`}
              onClick={() => (wakeActive ? void releaseWakeLock() : void enableWakeLock())}
            >
              <Icon name="sparkles" size={14} />
              <span>{wakeActive ? "防息屏已开" : "开启防息屏"}</span>
            </button>
          )}
          <button
            type="button"
            className={`cook-ctrl-btn${showRescue ? " active" : ""}`}
            onClick={() => {
              setShowRescue((v) => !v);
              setShowIngredients(false);
            }}
          >
            <Icon name="warning" size={14} />
            <span>翻车急救</span>
          </button>
          <button
            type="button"
            className={`cook-ctrl-btn${showIngredients ? " active" : ""}`}
            onClick={() => {
              setShowIngredients((v) => !v);
              setShowRescue(false);
            }}
          >
            <Icon name="bag" size={15} />
            <span>食材速查 ({ingredients.length})</span>
          </button>
          <button type="button" className="cook-close-btn" onClick={onClose} aria-label="退出专注模式">
            <Icon name="close" size={18} />
            <span>退出</span>
          </button>
        </div>
      </header>

      <div className="cook-mode-progress-track" aria-hidden="true">
        <span style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="cook-mode-body">
        {finished ? (
          <div className="cook-done-stage">
            <span className="cook-done-badge">
              <Icon name="circleCheck" size={34} />
            </span>
            <span className="eyebrow">DISH COMPLETED</span>
            <h2>
              太棒了！「{title}」已出锅<span className="heading-dot">。</span>
            </h2>
            <p>已为你自动记录到「已掌握菜谱」。趁热品尝后，不妨顺手记下一句今天的火候或调味观察。</p>
            <div className="cook-done-actions">
              <ShareCardButton
                label="生成今日出锅打卡图"
                variant="dark"
                data={{
                  kind: "dish",
                  title,
                  categoryTitle,
                  timeMinutes,
                  difficulty,
                  imageSrc: coverSrc,
                }}
              />
              <Link
                href={`/reviews?recipe=${encodeURIComponent(recipeId)}`}
                className="button outline"
                onClick={onClose}
              >
                <Icon name="journal" size={16} /> 去写 1 分钟复盘
              </Link>
              <button
                type="button"
                className="button outline"
                onClick={() => {
                  setFinished(false);
                  setStepIndex(0);
                }}
              >
                <Icon name="reset" size={15} /> 从第一步再看一遍
              </button>
              <button type="button" className="button secondary" onClick={onClose}>
                返回菜谱详情
              </button>
            </div>
          </div>
        ) : (
          <div
            className="cook-stage"
            onTouchStart={(event) => {
              if (event.touches.length === 1) {
                touchStartRef.current = {
                  x: event.touches[0].clientX,
                  y: event.touches[0].clientY,
                };
              }
            }}
            onTouchEnd={(event) => {
              const start = touchStartRef.current;
              touchStartRef.current = null;
              if (!start || event.changedTouches.length !== 1) return;
              const dx = event.changedTouches[0].clientX - start.x;
              const dy = event.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
              if (dx < 0 && stepIndex < steps.length - 1) {
                setStepIndex((i) => i + 1);
              } else if (dx > 0 && stepIndex > 0) {
                setStepIndex((i) => i - 1);
              }
            }}
          >
            <div className="cook-step-dots" role="tablist" aria-label="步骤切换">
              {steps.map((step, idx) => (
                <button
                  key={`${step.phase}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={idx === stepIndex}
                  className={`cook-dot${idx === stepIndex ? " active" : ""}${idx < stepIndex ? " passed" : ""}${step.isKeyStep ? " key" : ""}`}
                  onClick={() => setStepIndex(idx)}
                >
                  <span>{idx + 1}</span>
                  <em>{step.phase}</em>
                </button>
              ))}
            </div>

            <div className={`cook-card${currentStep.isKeyStep ? " is-key" : ""}`}>
              <div className="cook-card-top">
                <span className="cook-step-counter">
                  第 <strong>{stepIndex + 1}</strong> / {steps.length} 步
                </span>
                {currentStep.isKeyStep && (
                  <span className="key-step-badge">
                    <Icon name="flame" size={13} />
                    关键步骤{currentStep.keyFocus ? ` · ${currentStep.keyFocus}` : ""}
                  </span>
                )}
              </div>

              <h2 className="cook-phase-title">{currentStep.phase}</h2>

              <div className={`cook-card-grid${currentStep.visual ? " has-visual" : ""}`}>
                <div className="cook-card-copy">
                  <p className="cook-big-text">
                    {segments.map((seg, idx) =>
                      seg.unitHint ? (
                        <span key={idx} className="unit-annotated">
                          {seg.text}
                          <span className="cook-unit-hint">（{seg.unitHint}）</span>
                        </span>
                      ) : (
                        <span key={idx}>{seg.text}</span>
                      ),
                    )}
                  </p>

                  <div className="cook-signal-box">
                    <Icon name="circleCheck" size={19} />
                    <div>
                      <strong>成功观察信号</strong>
                      <p>{currentStep.successSignal}</p>
                    </div>
                  </div>

                  {currentStep.tip && (
                    <div className="cook-tip-box">
                      <Icon name="sparkles" size={16} />
                      <span>{currentStep.tip}</span>
                    </div>
                  )}

                  {currentStep.timerSeconds && (
                    <div className="cook-timer-box">
                      <StepTimer
                        key={`${recipeId}-cook-timer-${stepIndex}`}
                        seconds={currentStep.timerSeconds}
                        stepNumber={stepIndex + 1}
                      />
                    </div>
                  )}
                </div>

                {currentStep.visual && (
                  <figure className="cook-visual-box">
                    <button
                      type="button"
                      className="zoomable-img-btn"
                      aria-label={`放大查看图解：${currentStep.visual.caption}`}
                      onClick={() =>
                        setZoomedVisual({
                          src: tutorialIllustration(currentStep.visual!.illustration),
                          caption: currentStep.visual!.caption,
                        })
                      }
                    >
                      <Image
                        src={tutorialIllustration(currentStep.visual.illustration)}
                        alt={currentStep.visual.caption}
                        width={560}
                        height={380}
                        sizes="(max-width: 860px) 92vw, 440px"
                      />
                      <span className="zoom-badge">
                        <Icon name="search" size={11} /> 点击放大
                      </span>
                    </button>
                    <figcaption>{currentStep.visual.caption}</figcaption>
                  </figure>
                )}
              </div>
            </div>
          </div>
        )}

        {showIngredients && (
          <aside className="cook-ingredients-drawer" aria-label="食材快速对照">
            <div className="cook-drawer-head">
              <h3>
                <Icon name="bag" size={17} /> 食材速查
              </h3>
              <button
                type="button"
                className="icon-btn"
                aria-label="收起食材速查"
                onClick={() => setShowIngredients(false)}
              >
                <Icon name="close" size={17} />
              </button>
            </div>
            <p className="unit-legend-note">1 茶匙 = 5 mL · 1 汤匙 = 15 mL</p>
            <dl className="ingredient-list">
              {ingredients.map(({ name, amount }) => {
                const hint = explainIngredientUnit(name, amount);
                return (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>
                      <span>{amount}</span>
                      {hint && <small className="ingredient-unit-hint">{hint}</small>}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </aside>
        )}
        {showRescue && (
          <aside className="cook-ingredients-drawer" aria-label="灶台翻车急救速查">
            <div className="cook-drawer-head">
              <h3>
                <Icon name="warning" size={17} /> 10 秒翻车急救
              </h3>
              <button
                type="button"
                className="icon-btn"
                aria-label="收起翻车急救"
                onClick={() => setShowRescue(false)}
              >
                <Icon name="close" size={17} />
              </button>
            </div>
            <p className="unit-legend-note">不用退出当前步骤，直接看对应症状救场：</p>
            <ul className="cook-rescue-list">
              {rescueCases.map((item) => (
                <li key={item.id}>
                  <span className="rescue-cat-tag">{rescueCategories[item.category]}</span>
                  <strong>{item.symptom}</strong>
                  <p>{item.immediateFix}</p>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {!finished && (
        <footer className="cook-mode-footer">
          <button
            type="button"
            className="button outline cook-nav-btn"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          >
            <Icon name="back" size={17} /> 上一步
          </button>

          <span className="cook-kbd-hint">手机左右滑动 / 键盘 ← → 翻步</span>

          {stepIndex < steps.length - 1 ? (
            <button
              type="button"
              className="button dark cook-nav-btn"
              onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
            >
              下一步：{steps[stepIndex + 1].phase} <Icon name="arrow" size={17} />
            </button>
          ) : (
            <button type="button" className="button primary cook-nav-btn" onClick={handleFinishDish}>
              <Icon name="check" size={17} /> 完成这道菜
            </button>
          )}
        </footer>
      )}
      {zoomedVisual && (
        <ImageLightbox
          src={zoomedVisual.src}
          alt={zoomedVisual.caption}
          caption={zoomedVisual.caption}
          onClose={() => setZoomedVisual(null)}
        />
      )}
    </div>
  );
}
