"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { ImageLightbox } from "@/components/image-lightbox";
import { ShareCardButton } from "@/components/share-card";
import type { GuideStep } from "@/data/recipe-guides";
import { rescueCases, rescueCategories } from "@/data/rescue-guide";
import { tutorialIllustration } from "@/data/tutorials";
import {
  analyzeGuideStep,
  tokenizeRichStepText,
  type KitchenTermEntry,
} from "@/lib/beginner-guide";
import { scaleAmount } from "@/lib/shopping-merge";
import { useKitchen } from "@/lib/storage";
import type { Ingredient } from "@/lib/types";
import { explainIngredientUnit } from "@/lib/units";

type WakeLockSentinelLike = {
  release: () => Promise<void>;
};

type PersistentTimerState = {
  duration: number;
  remaining: number;
  deadline: number | null;
  ended: boolean;
};

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.15;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.52);
    });
  } catch {
    // Ignore audio errors
  }
  try {
    navigator.vibrate?.([180, 80, 180]);
  } catch {
    // Ignore vibration errors
  }
}

function formatMMSS(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function matchStepIngredients(stepText: string, ingredients: readonly Ingredient[]): Ingredient[] {
  return ingredients.filter((ing) => {
    const base = ing.name.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
    if (!base) return false;
    if (stepText.includes(base)) return true;
    // Also match common short roots like "生抽", "豆腐", "鸡胸", "虾仁", "盐", "糖", "醋", "蒜", "葱", "姜"
    const core = base.replace(/^(鲜|熟|干|细|纯|去骨|去刺|无盐|全麦|水浸|长|嫩|板|内酯|白|黑|红|青|大|小)/, "");
    return core.length >= 2 && stepText.includes(core);
  });
}

export function CookModeTrigger({
  recipeId,
  title,
  ingredients,
  steps,
  variant = "hero",
  categoryTitle = "私房家常",
  timeMinutes = 15,
  difficulty = "家常",
  servings = 2,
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
  servings?: number;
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
          baseServings={servings}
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
  baseServings,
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
  baseServings: number;
  coverSrc?: string;
  onClose: () => void;
}) {
  const {
    state: { progress, equipment },
    toggleCompletion,
    setServingsScale,
    ready,
  } = useKitchen();

  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showIngredients, setShowIngredients] = useState(false);
  const [showRescue, setShowRescue] = useState(false);
  const [zoomedVisual, setZoomedVisual] = useState<{ src: string; caption: string } | null>(null);
  const [wakeSupported, setWakeSupported] = useState(false);
  const [wakeActive, setWakeActive] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [activeTerm, setActiveTerm] = useState<KitchenTermEntry | null>(null);
  const [cookSubDone, setCookSubDone] = useState<Record<string, boolean>>({});
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

  // Persistent multi-step timers (never lost when switching steps!)
  const [timers, setTimers] = useState<Record<number, PersistentTimerState>>(() => {
    const init: Record<number, PersistentTimerState> = {};
    steps.forEach((step, idx) => {
      if (step.timerSeconds && step.timerSeconds > 0) {
        init[idx] = {
          duration: step.timerSeconds,
          remaining: step.timerSeconds,
          deadline: null,
          ended: false,
        };
      }
    });
    return init;
  });

  const isCompleted = progress.completedRecipeIds.includes(recipeId);
  const currentStep = steps[stepIndex];
  const progressPercent = finished ? 100 : Math.round(((stepIndex + 1) / steps.length) * 100);
  const scaleFactor = (equipment.servingsScale || baseServings) / Math.max(1, baseServings);

  const stepIngredients = useMemo(
    () => (currentStep ? matchStepIngredients(currentStep.text, ingredients) : []),
    [currentStep, ingredients],
  );

  const analyzedStep = useMemo(
    () => (currentStep ? analyzeGuideStep(currentStep, ingredients, stepIndex, steps.length) : null),
    [currentStep, ingredients, stepIndex, steps.length],
  );

  useEffect(() => {
    setActiveTerm(null);
  }, [stepIndex]);

  // Shared tick loop for ALL running timers across all steps
  const hasRunningTimer = Object.values(timers).some((t) => t.deadline !== null);
  useEffect(() => {
    if (!hasRunningTimer) return;
    const interval = window.setInterval(() => {
      let triggeredChime = false;
      setTimers((prev) => {
        let changed = false;
        const next: Record<number, PersistentTimerState> = { ...prev };
        const now = Date.now();
        for (const [keyStr, timer] of Object.entries(prev)) {
          if (timer.deadline === null) continue;
          const idx = Number(keyStr);
          const left = Math.max(0, Math.ceil((timer.deadline - now) / 1000));
          if (left !== timer.remaining || left === 0) {
            changed = true;
            if (left === 0) {
              triggeredChime = true;
              next[idx] = { ...timer, remaining: 0, deadline: null, ended: true };
            } else {
              next[idx] = { ...timer, remaining: left, ended: false };
            }
          }
        }
        return changed ? next : prev;
      });
      if (triggeredChime && soundOnRef.current) {
        playChime();
      }
    }, 200);
    return () => window.clearInterval(interval);
  }, [hasRunningTimer]);

  const toggleStepTimer = useCallback((idx: number) => {
    setTimers((prev) => {
      const current = prev[idx];
      if (!current) return prev;
      if (current.deadline !== null) {
        const left = Math.max(0, Math.ceil((current.deadline - Date.now()) / 1000));
        return { ...prev, [idx]: { ...current, remaining: left, deadline: null } };
      }
      const startFrom = current.ended || current.remaining <= 0 ? current.duration : current.remaining;
      return {
        ...prev,
        [idx]: {
          ...current,
          remaining: startFrom,
          deadline: Date.now() + startFrom * 1000,
          ended: false,
        },
      };
    });
  }, []);

  const resetStepTimer = useCallback((idx: number) => {
    setTimers((prev) => {
      const current = prev[idx];
      if (!current) return prev;
      return {
        ...prev,
        [idx]: { ...current, remaining: current.duration, deadline: null, ended: false },
      };
    });
  }, []);

  // Voice narration (Web Speech API)
  const speakStep = useCallback(
    (idx: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const s = steps[idx];
      if (!s) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(
          `第 ${idx + 1} 步，${s.phase}。${s.text} 观察信号：${s.successSignal}`,
        );
        utter.lang = "zh-CN";
        utter.rate = 0.96;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore speech synthesis errors
      }
    },
    [steps],
  );

  useEffect(() => {
    setVoiceSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  useEffect(() => {
    if (voiceOn && !finished) {
      speakStep(stepIndex);
    } else if (!voiceOn && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [voiceOn, stepIndex, finished, speakStep]);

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

  // Screen Wake Lock API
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
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Ignore
    }
    setFinished(true);
  }

  const currentTimer = timers[stepIndex];
  const activeBackgroundTimers = Object.entries(timers)
    .map(([k, t]) => ({ idx: Number(k), timer: t }))
    .filter(({ timer }) => timer.deadline !== null || timer.ended);

  return (
    <div className="cook-mode-overlay" role="dialog" aria-modal="true" aria-label={`${title} 灶台专注模式`}>
      <header className="cook-mode-header">
        <div className="cook-mode-title">
          <span className="cook-mode-pill">灶台专注模式</span>
          <strong>{title}</strong>
        </div>

        <div className="cook-mode-controls">
          {voiceSupported && (
            <button
              type="button"
              className={`cook-ctrl-btn${voiceOn ? " active" : ""}`}
              onClick={() => setVoiceOn((v) => !v)}
            >
              <Icon name="bell" size={14} />
              <span>{voiceOn ? "语音播报开" : "语音朗读"}</span>
            </button>
          )}
          {wakeSupported && (
            <button
              type="button"
              className={`cook-ctrl-btn${wakeActive ? " active" : ""}`}
              onClick={() => (wakeActive ? void releaseWakeLock() : void enableWakeLock())}
            >
              <Icon name="sparkles" size={14} />
              <span>{wakeActive ? "防息屏" : "开防息屏"}</span>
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
            <span>食材 ({equipment.servingsScale || baseServings}人份)</span>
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

      {/* Persistent Multi-Step Timer Dock (survives step switching!) */}
      {activeBackgroundTimers.length > 0 && (
        <div className="cook-floating-timers" role="region" aria-label="后台运行中的计时器">
          {activeBackgroundTimers.map(({ idx, timer }) => (
            <div
              key={idx}
              className={`cook-float-timer-chip${timer.ended ? " ended" : ""}`}
            >
              <button
                type="button"
                className="cook-float-timer-jump"
                onClick={() => {
                  setFinished(false);
                  setStepIndex(idx);
                }}
              >
                <Icon name="clock" size={13} />
                <span>第 {idx + 1} 步：{steps[idx]?.phase}</span>
                <strong>{timer.ended ? "时间到！" : formatMMSS(timer.remaining)}</strong>
              </button>
              <button
                type="button"
                className="cook-float-timer-btn"
                onClick={() => (timer.ended ? resetStepTimer(idx) : toggleStepTimer(idx))}
              >
                {timer.ended ? "知道了" : timer.deadline ? "暂停" : "继续"}
              </button>
            </div>
          ))}
        </div>
      )}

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
                <div className="cook-card-top-right">
                  {voiceSupported && (
                    <button
                      type="button"
                      className="subtle-button"
                      onClick={() => speakStep(stepIndex)}
                    >
                      <Icon name="play" size={12} /> 朗读本步
                    </button>
                  )}
                  {currentStep.isKeyStep && (
                    <span className="key-step-badge">
                      <Icon name="flame" size={13} />
                      关键步骤{currentStep.keyFocus ? ` · ${currentStep.keyFocus}` : ""}
                    </span>
                  )}
                </div>
              </div>

              <div className="cook-phase-row">
                <h2 className="cook-phase-title">{currentStep.phase}</h2>
                {analyzedStep && (
                  <span
                    className={`heat-pill tone-${analyzedStep.heat.tone}`}
                    title={analyzedStep.heat.detail}
                  >
                    <Icon name={analyzedStep.heat.tone === "prep" ? "knife" : "flame"} size={13} />
                    <strong>{analyzedStep.heat.label}</strong>
                    <em>{analyzedStep.heat.detail}</em>
                  </span>
                )}
              </div>

              {/* Step-relevant scaled ingredient chips (Mealie / Cooklang pattern) */}
              {stepIngredients.length > 0 && (
                <div className="cook-step-ing-strip" aria-label="本步用到食材">
                  <span className="cook-step-ing-label">本步用到（{equipment.servingsScale || baseServings}人份）</span>
                  {stepIngredients.map((ing) => {
                    const scaled = scaleAmount(ing.amount, scaleFactor);
                    const hint = explainIngredientUnit(ing.name, scaled);
                    return (
                      <span key={ing.name} className="cook-step-ing-chip">
                        <strong>{ing.name}</strong> {scaled}
                        {hint && <em>（{hint}）</em>}
                      </span>
                    );
                  })}
                </div>
              )}

              <div className={`cook-card-grid${currentStep.visual ? " has-visual" : ""}`}>
                <div className="cook-card-copy">
                  {analyzedStep && analyzedStep.actions.length >= 2 ? (
                    <ul className="atomic-action-list cook-atomic-list" aria-label="拆解动作清单">
                      {analyzedStep.actions.map((act, actIdx) => {
                        const key = `${stepIndex}-${actIdx}`;
                        const done = Boolean(cookSubDone[key]);
                        const tokens = tokenizeRichStepText(act);
                        return (
                          <li key={actIdx} className={`atomic-action-item${done ? " done" : ""}`}>
                            <button
                              type="button"
                              className="atomic-check-btn"
                              aria-pressed={done}
                              onClick={() => setCookSubDone((p) => ({ ...p, [key]: !p[key] }))}
                            >
                              {done ? <Icon name="check" size={12} /> : actIdx + 1}
                            </button>
                            <span className="atomic-action-text cook-atomic-text">
                              {tokens.map((seg, i) =>
                                seg.kind === "unit" ? (
                                  <span key={i} className="unit-annotated">
                                    {seg.text}
                                    <span className="cook-unit-hint">（{seg.unitHint}）</span>
                                  </span>
                                ) : seg.kind === "term" ? (
                                  <button
                                    key={i}
                                    type="button"
                                    className={`glossary-term-btn${activeTerm?.term === seg.entry.term ? " active" : ""}`}
                                    onClick={() =>
                                      setActiveTerm((cur) =>
                                        cur?.term === seg.entry.term ? null : seg.entry,
                                      )
                                    }
                                  >
                                    {seg.text}
                                  </button>
                                ) : (
                                  <span key={i}>{seg.text}</span>
                                ),
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="cook-big-text">
                      {tokenizeRichStepText(currentStep.text).map((seg, idx) =>
                        seg.kind === "unit" ? (
                          <span key={idx} className="unit-annotated">
                            {seg.text}
                            <span className="cook-unit-hint">（{seg.unitHint}）</span>
                          </span>
                        ) : seg.kind === "term" ? (
                          <button
                            key={idx}
                            type="button"
                            className={`glossary-term-btn${activeTerm?.term === seg.entry.term ? " active" : ""}`}
                            onClick={() =>
                              setActiveTerm((cur) => (cur?.term === seg.entry.term ? null : seg.entry))
                            }
                          >
                            {seg.text}
                          </button>
                        ) : (
                          <span key={idx}>{seg.text}</span>
                        ),
                      )}
                    </p>
                  )}

                  {activeTerm && (
                    <div className="glossary-card" role="note">
                      <div className="glossary-card-head">
                        <strong>
                          <Icon name="book" size={14} /> 什么是「{activeTerm.term}」？
                        </strong>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="关闭术语解释"
                          onClick={() => setActiveTerm(null)}
                        >
                          <Icon name="close" size={14} />
                        </button>
                      </div>
                      <p className="glossary-plain">{activeTerm.plainMeaning}</p>
                      <div className="glossary-grid">
                        <div>
                          <span>肉眼怎么看</span>
                          <p>{activeTerm.visualCue}</p>
                        </div>
                        <div className="trap">
                          <span>新手避坑</span>
                          <p>{activeTerm.rookieTrap}</p>
                        </div>
                      </div>
                    </div>
                  )}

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

                  {currentTimer && (
                    <div className="cook-timer-box">
                      <div
                        className={`step-timer${currentTimer.ended ? " timer-ended" : ""}`}
                        aria-label={`第 ${stepIndex + 1} 步持久计时器`}
                      >
                        <span className="timer-value" role="timer">
                          <Icon name="clock" size={18} />
                          {formatMMSS(currentTimer.remaining)}
                        </span>
                        <button
                          type="button"
                          className="button timer-button"
                          onClick={() => toggleStepTimer(stepIndex)}
                        >
                          <Icon name={currentTimer.deadline ? "pause" : "play"} size={15} />
                          {currentTimer.deadline ? "暂停" : currentTimer.ended ? "再计一次" : "开始"}
                        </button>
                        <button
                          type="button"
                          className="button timer-button"
                          onClick={() => resetStepTimer(stepIndex)}
                        >
                          <Icon name="reset" size={15} /> 重置
                        </button>
                        <button
                          type="button"
                          className="button timer-button"
                          aria-pressed={soundOn}
                          onClick={() => setSoundOn((v) => !v)}
                        >
                          <Icon name="bell" size={14} /> {soundOn ? "响铃开" : "静音"}
                        </button>
                        <span className="timer-status" role="status">
                          {currentTimer.ended
                            ? "时间到！请检查观察信号。"
                            : currentTimer.deadline
                              ? "切去后面看步骤也不会中断计时"
                              : ""}
                        </span>
                      </div>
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
            <div className="pill-options" style={{ marginBottom: 10 }}>
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  className={(equipment.servingsScale || baseServings) === num ? "active" : ""}
                  onClick={() => setServingsScale(num)}
                >
                  {num} 人份
                </button>
              ))}
            </div>
            <p className="unit-legend-note">1 茶匙 = 5 mL · 1 汤匙 = 15 mL（已随人数实时换算）</p>
            <dl className="ingredient-list">
              {ingredients.map(({ name, amount }) => {
                const scaled = scaleAmount(amount, scaleFactor);
                const hint = explainIngredientUnit(name, scaled);
                return (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>
                      <span>{scaled}</span>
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

          <span className="cook-kbd-hint">手机左右滑 / 键盘 ← → 翻步 · 计时切步不断</span>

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
