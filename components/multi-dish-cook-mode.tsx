"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { ImageLightbox } from "@/components/image-lightbox";
import { rescueCases, rescueCategories } from "@/data/rescue-guide";
import { tutorialIllustration } from "@/data/tutorials";
import { buildMultiDishTimeline, type MultiDishInput } from "@/lib/multi-dish-orchestrator";
import { mergeShoppingItems } from "@/lib/shopping-merge";
import { useKitchen } from "@/lib/storage";
import { explainIngredientUnit, splitStepWithUnitHints } from "@/lib/units";

type WakeLockSentinelLike = { release: () => Promise<void> };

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
    // Ignore
  }
}

function formatMMSS(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function MultiDishCookTrigger({
  dishes,
  recipeIds,
  customDishes = [],
  label = "统筹同时做这桌菜",
  variant = "small",
}: {
  dishes?: readonly MultiDishInput[];
  recipeIds?: readonly string[];
  customDishes?: readonly MultiDishInput[];
  label?: string;
  variant?: "dark" | "outline" | "small";
}) {
  const [open, setOpen] = useState(false);
  const [loadedDishes, setLoadedDishes] = useState<MultiDishInput[] | null>(null);
  const [loading, setLoading] = useState(false);

  const totalCount = dishes ? dishes.length : (recipeIds?.length ?? 0) + customDishes.length;
  if (totalCount < 2) return null;

  const btnClass =
    variant === "dark" ? "button dark" : variant === "outline" ? "button outline" : "button dark small";

  async function handleOpen() {
    if (dishes && dishes.length >= 2) {
      setLoadedDishes([...dishes]);
      setOpen(true);
      return;
    }
    setLoading(true);
    try {
      const [{ recipesById }, { getRecipeGuide }] = await Promise.all([
        import("@/data"),
        import("@/data/recipe-guides"),
      ]);
      const builtInDishes: MultiDishInput[] = [];
      for (const id of recipeIds ?? []) {
        const recipe = recipesById.get(id);
        if (!recipe) continue;
        builtInDishes.push({
          id: recipe.id,
          title: recipe.title,
          timeMinutes: recipe.timeMinutes,
          servings: recipe.servings,
          ingredients: recipe.ingredients,
          steps: getRecipeGuide(recipe.id),
        });
      }
      const combined = [...builtInDishes, ...customDishes];
      if (combined.length >= 2) {
        setLoadedDishes(combined);
        setOpen(true);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button type="button" className={btnClass} disabled={loading} onClick={() => void handleOpen()}>
        <Icon name="flame" size={14} /> {loading ? "正在排程…" : `${label}（${totalCount} 道）`}
      </button>

      {open && loadedDishes && (
        <MultiDishCookOverlay dishes={loadedDishes} onClose={() => setOpen(false)} />
      )}
    </>
  );
}

function MultiDishCookOverlay({
  dishes,
  onClose,
}: {
  dishes: readonly MultiDishInput[];
  onClose: () => void;
}) {
  const {
    state: { progress, equipment },
    toggleCompletion,
    setServingsScale,
    ready,
  } = useKitchen();

  const singleBurner = equipment.tools.includes("single-burner");
  const timeline = useMemo(
    () => buildMultiDishTimeline(dishes, { singleBurner }),
    [dishes, singleBurner],
  );
  const steps = timeline.steps;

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
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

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

  const currentStep = steps[stepIndex];
  const progressPercent = finished ? 100 : Math.round(((stepIndex + 1) / Math.max(1, steps.length)) * 100);
  const activeServings = equipment.servingsScale || 2;

  const mergedAllIngredients = useMemo(() => {
    const raw = dishes.flatMap((d) =>
      d.ingredients.map((ing, i) => ({
        id: `${d.id}-${i}`,
        name: ing.name,
        amount: ing.amount,
        checked: false,
        sourceRecipeId: d.id,
      })),
    );
    return mergeShoppingItems(raw, activeServings / 2);
  }, [dishes, activeServings]);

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
      if (triggeredChime && soundOnRef.current) playChime();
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
        [idx]: { ...current, remaining: startFrom, deadline: Date.now() + startFrom * 1000, ended: false },
      };
    });
  }, []);

  const resetStepTimer = useCallback((idx: number) => {
    setTimers((prev) => {
      const current = prev[idx];
      if (!current) return prev;
      return { ...prev, [idx]: { ...current, remaining: current.duration, deadline: null, ended: false } };
    });
  }, []);

  const speakStep = useCallback(
    (idx: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const s = steps[idx];
      if (!s) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(
          `${s.dishTitle}，${s.phase}。${s.text} 观察信号：${s.successSignal}`,
        );
        utter.lang = "zh-CN";
        utter.rate = 0.96;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore
      }
    },
    [steps],
  );

  useEffect(() => {
    setVoiceSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore
      }
    };
  }, []);

  useEffect(() => {
    if (voiceOn && !finished) speakStep(stepIndex);
    else if (!voiceOn && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [voiceOn, stepIndex, finished, speakStep]);

  useEffect(() => {
    const supported = typeof navigator !== "undefined" && "wakeLock" in navigator;
    setWakeSupported(supported);
    async function acquire() {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
        };
        if (!nav.wakeLock) return;
        wakeLockRef.current = await nav.wakeLock.request("screen");
        setWakeActive(true);
      } catch {
        setWakeActive(false);
      }
    }
    if (supported) void acquire();
    return () => {
      void wakeLockRef.current?.release().catch(() => {});
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (showIngredients) setShowIngredients(false);
        else if (showRescue) setShowRescue(false);
        else onClose();
      } else if (!finished && !showIngredients && !showRescue && event.key === "ArrowRight") {
        if (stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
      } else if (!finished && !showIngredients && !showRescue && event.key === "ArrowLeft") {
        if (stepIndex > 0) setStepIndex((i) => i - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepIndex, steps.length, finished, showIngredients, showRescue, onClose]);

  function handleFinishTable() {
    if (ready) {
      for (const dish of dishes) {
        if (!progress.completedRecipeIds.includes(dish.id)) {
          toggleCompletion("recipe", dish.id);
        }
      }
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
  const segments = currentStep ? splitStepWithUnitHints(currentStep.text) : [];

  return (
    <div className="cook-mode-overlay" role="dialog" aria-modal="true" aria-label="多菜并行统筹做菜模式">
      <header className="cook-mode-header">
        <div className="cook-mode-title">
          <span className="cook-mode-pill">一桌统筹 · {dishes.length} 道菜</span>
          <strong>
            预计 {timeline.estimatedParallelMinutes} 分钟
            {timeline.savedMinutes > 0 && `（省 ${timeline.savedMinutes} 分钟）`}
          </strong>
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
            <button type="button" className={`cook-ctrl-btn${wakeActive ? " active" : ""}`} disabled>
              <Icon name="sparkles" size={14} />
              <span>{wakeActive ? "防息屏" : "屏幕常亮"}</span>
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
            <span>整桌食材 ({activeServings}人份)</span>
          </button>
          <button type="button" className="cook-close-btn" onClick={onClose} aria-label="退出统筹模式">
            <Icon name="close" size={18} />
            <span>退出</span>
          </button>
        </div>
      </header>

      <div className="cook-mode-progress-track" aria-hidden="true">
        <span style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="multi-cook-ribbon">
        <div className="multi-dish-legend">
          {dishes.map((d, idx) => (
            <span key={d.id} className={`dish-badge dish-tone-${idx % 4}`}>
              {d.title}
            </span>
          ))}
        </div>
        <small>{timeline.strategySummary}</small>
      </div>

      {activeBackgroundTimers.length > 0 && (
        <div className="cook-floating-timers" role="region" aria-label="后台运行中的多菜计时器">
          {activeBackgroundTimers.map(({ idx, timer }) => (
            <div key={idx} className={`cook-float-timer-chip${timer.ended ? " ended" : ""}`}>
              <button
                type="button"
                className="cook-float-timer-jump"
                onClick={() => {
                  setFinished(false);
                  setStepIndex(idx);
                }}
              >
                <Icon name="clock" size={13} />
                <span>
                  [{steps[idx]?.dishTitle}] {steps[idx]?.phase}
                </span>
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
              <Icon name="trophy" size={34} />
            </span>
            <span className="eyebrow">FULL TABLE SERVED</span>
            <h2>
              整桌 {dishes.length} 道热菜同步出锅啦<span className="heading-dot">！</span>
            </h2>
            <p>
              「{dishes.map((d) => d.title).join("、")}」已全部记录到你的已掌握菜谱。趁热开饭！
            </p>
            <div className="cook-done-actions">
              <button
                type="button"
                className="button outline"
                onClick={() => {
                  setFinished(false);
                  setStepIndex(0);
                }}
              >
                <Icon name="reset" size={15} /> 重看时间轴
              </button>
              <button type="button" className="button dark" onClick={onClose}>
                完成并返回
              </button>
            </div>
          </div>
        ) : (
          currentStep && (
            <div
              className="cook-stage"
              onTouchStart={(event) => {
                if (event.touches.length === 1) {
                  touchStartRef.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
                }
              }}
              onTouchEnd={(event) => {
                const start = touchStartRef.current;
                touchStartRef.current = null;
                if (!start || event.changedTouches.length !== 1) return;
                const dx = event.changedTouches[0].clientX - start.x;
                const dy = event.changedTouches[0].clientY - start.y;
                if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
                if (dx < 0 && stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
                else if (dx > 0 && stepIndex > 0) setStepIndex((i) => i - 1);
              }}
            >
              <div className="multi-stage-banner">
                <span>{currentStep.stageLabel}</span>
                <strong>
                  统筹第 {stepIndex + 1} / {steps.length} 步
                </strong>
              </div>

              <div className={`cook-card${currentStep.isKeyStep ? " is-key" : ""}`}>
                <div className="cook-card-top">
                  <span className={`dish-badge dish-tone-${currentStep.dishIndex % 4}`}>
                    {currentStep.dishTitle}（第 {currentStep.originalStepIndex + 1}/{currentStep.totalDishSteps} 步）
                  </span>
                  <div className="cook-card-top-right">
                    {voiceSupported && (
                      <button type="button" className="subtle-button" onClick={() => speakStep(stepIndex)}>
                        <Icon name="play" size={12} /> 朗读本步
                      </button>
                    )}
                    {currentStep.isKeyStep && (
                      <span className="key-step-badge">
                        <Icon name="flame" size={13} />
                        关键步骤
                      </span>
                    )}
                  </div>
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

                    {currentTimer && (
                      <div className="cook-timer-box">
                        <div className={`step-timer${currentTimer.ended ? " timer-ended" : ""}`}>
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
                            {currentTimer.deadline ? "暂停" : currentTimer.ended ? "再计一次" : "开后台计时"}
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
                              ? "时间到！"
                              : currentTimer.deadline
                                ? "已挂后台，直接点「下一步」去忙别的菜吧！"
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
          )
        )}

        {showIngredients && (
          <aside className="cook-ingredients-drawer" aria-label="整桌合并食材对照">
            <div className="cook-drawer-head">
              <h3>
                <Icon name="bag" size={17} /> 整桌食材总览
              </h3>
              <button type="button" className="icon-btn" onClick={() => setShowIngredients(false)}>
                <Icon name="close" size={17} />
              </button>
            </div>
            <div className="pill-options" style={{ marginBottom: 10 }}>
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  className={activeServings === num ? "active" : ""}
                  onClick={() => setServingsScale(num)}
                >
                  {num} 人份
                </button>
              ))}
            </div>
            <dl className="ingredient-list">
              {mergedAllIngredients.map((item) => {
                const hint = explainIngredientUnit(item.name, item.displayAmount);
                return (
                  <div key={item.key}>
                    <dt>{item.name}</dt>
                    <dd>
                      <span>{item.displayAmount}</span>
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
              <button type="button" className="icon-btn" onClick={() => setShowRescue(false)}>
                <Icon name="close" size={17} />
              </button>
            </div>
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

          <span className="cook-kbd-hint">多菜交错排程 · 后台计时切步不断</span>

          {stepIndex < steps.length - 1 ? (
            <button
              type="button"
              className="button dark cook-nav-btn"
              onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
            >
              下一步：{steps[stepIndex + 1].dishTitle} <Icon name="arrow" size={17} />
            </button>
          ) : (
            <button type="button" className="button primary cook-nav-btn" onClick={handleFinishTable}>
              <Icon name="trophy" size={17} /> 整桌同步出锅！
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
