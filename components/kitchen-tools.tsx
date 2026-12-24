"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { useKitchen } from "@/lib/storage";
import { explainSeasoningAmount } from "@/lib/units";
import type { Ingredient } from "@/lib/types";

export type ToolRecipe = {
  id: string;
  title: string;
  servings: number;
  timeMinutes: number;
  ingredients: readonly Ingredient[];
};

type ToolTab = "timers" | "seasoning" | "scale" | "temp";

type TimerItem = {
  id: string;
  label: string;
  totalSeconds: number;
  remaining: number;
  running: boolean;
  deadline: number | null;
  done: boolean;
};

const timerPresets = [
  { label: "青菜焯水", seconds: 90 },
  { label: "炒土豆丝", seconds: 150 },
  { label: "煎鸡排单面", seconds: 180 },
  { label: "葱香蒸水蛋", seconds: 480 },
  { label: "煮意面", seconds: 540 },
  { label: "小火炖汤", seconds: 900 },
];

type SeasoningFormula = {
  id: string;
  name: string;
  subtitle: string;
  baseGrams: number;
  tip: string;
  items: { name: string; baseAmount: number; unit: string }[];
};

const seasoningFormulas: SeasoningFormula[] = [
  {
    id: "simple",
    name: "清炒绿叶菜",
    subtitle: "清爽脆嫩、少油少盐",
    baseGrams: 250,
    tip: "先放一半盐翻匀，夹一根最厚的梗尝过再决定是否补盐。",
    items: [
      { name: "食用油", baseAmount: 2, unit: "茶匙" },
      { name: "细盐（起始）", baseAmount: 0.25, unit: "茶匙" },
      { name: "蒜片（可选）", baseAmount: 2, unit: "瓣" },
    ],
  },
  {
    id: "savory",
    name: "家常咸鲜快炒",
    subtitle: "适合鸡丁、豆腐、菇类与混合时蔬",
    baseGrams: 250,
    tip: "生抽已含咸味，先不用额外加盐；淋汁前调小火防糊锅。",
    items: [
      { name: "生抽", baseAmount: 1, unit: "茶匙" },
      { name: "饮用水", baseAmount: 2, unit: "茶匙" },
      { name: "食用油", baseAmount: 2, unit: "茶匙" },
      { name: "白胡椒粉（可选）", baseAmount: 0.125, unit: "茶匙" },
    ],
  },
  {
    id: "sweet-sour",
    name: "家常酸甜口",
    subtitle: "醋 2 : 糖 1 起步，开胃下饭",
    baseGrams: 250,
    tip: "先尝一勺调好的汁，酸或甜每次只调整一个变量。",
    items: [
      { name: "米醋", baseAmount: 2, unit: "茶匙" },
      { name: "白糖", baseAmount: 1, unit: "茶匙" },
      { name: "生抽", baseAmount: 1, unit: "茶匙" },
      { name: "饮用水", baseAmount: 2, unit: "汤匙" },
      { name: "玉米淀粉（勾芡可选）", baseAmount: 0.5, unit: "茶匙" },
    ],
  },
  {
    id: "braise",
    name: "家常红烧焖炖",
    subtitle: "生抽提鲜、老抽上色",
    baseGrams: 250,
    tip: "老抽也含盐，汤汁还流动时试味，避免收干后变咸。",
    items: [
      { name: "生抽", baseAmount: 2, unit: "茶匙" },
      { name: "老抽", baseAmount: 0.5, unit: "茶匙" },
      { name: "白糖", baseAmount: 0.5, unit: "茶匙" },
      { name: "饮用水", baseAmount: 120, unit: "mL" },
    ],
  },
  {
    id: "blanch-sauce",
    name: "白灼淋汁",
    subtitle: "适合菜心、生菜、芥兰苗",
    baseGrams: 250,
    tip: "青菜焯熟务必充分沥水，淋汁才不会被稀释。",
    items: [
      { name: "生抽", baseAmount: 2, unit: "茶匙" },
      { name: "饮用水", baseAmount: 1, unit: "汤匙" },
      { name: "香油", baseAmount: 0.5, unit: "茶匙" },
    ],
  },
  {
    id: "salad",
    name: "柠檬油醋汁",
    subtitle: "清爽西式沙拉与冷拌蔬菜",
    baseGrams: 300,
    tip: "先淋三分之二轻拌，试味后再补，避免碗底积汁。",
    items: [
      { name: "橄榄油", baseAmount: 2, unit: "茶匙" },
      { name: "现榨柠檬汁", baseAmount: 1, unit: "茶匙" },
      { name: "米醋", baseAmount: 0.5, unit: "茶匙" },
      { name: "细盐上限", baseAmount: 0.125, unit: "茶匙" },
    ],
  },
];

const tempGuide = [
  {
    name: "禽肉（鸡胸 / 鸡腿 / 鸭肉）",
    tempC: 74,
    bar: 86,
    tone: "rose",
    note: "用干净温度计从侧面插入最厚处中心，避开骨头和锅底。",
  },
  {
    name: "剩菜彻底复热",
    tempC: 74,
    bar: 86,
    tone: "rose",
    note: "汤汁煮沸、固体食物中心温度达到 74°C 再食用。",
  },
  {
    name: "猪牛绞肉 / 肉丸",
    tempC: 71,
    bar: 80,
    tone: "amber",
    note: "肉色受腌料影响不可靠，各块最厚处均应达标。",
  },
  {
    name: "蛋类混合菜（蒸蛋 / 蛋卷）",
    tempC: 71,
    bar: 80,
    tone: "amber",
    note: "蛋液全部凝固无流动生蛋液，中心达到 71°C。",
  },
  {
    name: "鱼片 / 鳕鱼",
    tempC: 63,
    bar: 68,
    tone: "sage",
    note: "鱼肉呈不透明片状易拨开，最厚处中心至少 63°C。",
  },
  {
    name: "冰箱冷藏安全线",
    tempC: 4,
    bar: 18,
    tone: "blue",
    note: "易腐食材室温不超过 2 小时（>32°C 时不超过 1 小时），尽快分装浅盒冷藏。",
  },
];

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.16;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.56);
    });
  } catch {
    // Ignore audio restrictions if muted
  }
}

function formatSmartNumber(value: number): string {
  const rounded = Math.round(value * 4) / 4;
  if (rounded <= 0.125) return "1/8";
  if (Math.abs(rounded - 0.25) < 0.01) return "1/4";
  if (Math.abs(rounded - 0.5) < 0.01) return "1/2";
  if (Math.abs(rounded - 0.75) < 0.01) return "3/4";
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(1).replace(/\.0$/, "");
}

function scaleAmountText(amount: string, ratio: number): string {
  if (Math.abs(ratio - 1) < 0.01) return amount;
  return amount.replace(/(\d+)\s*\/\s*(\d+)|\d+(?:\.\d+)?/g, (match, num, den) => {
    const parsed = num && den ? Number(num) / Number(den) : Number(match);
    if (!Number.isFinite(parsed)) return match;
    const scaled = parsed * ratio;
    if (scaled < 1) return formatSmartNumber(scaled);
    return Number.isInteger(Math.round(scaled * 10) / 10)
      ? String(Math.round(scaled))
      : (Math.round(scaled * 10) / 10).toString();
  });
}

function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function KitchenTools({ recipes }: { recipes: readonly ToolRecipe[] }) {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");
  const resolvedInitial: ToolTab =
    initialTab === "seasoning" || initialTab === "scale" || initialTab === "temp" ? initialTab : "timers";

  const [tab, setTab] = useState<ToolTab>(resolvedInitial);
  const { addIngredients, ready } = useKitchen();

  useEffect(() => {
    if (initialTab === "timers" || initialTab === "seasoning" || initialTab === "scale" || initialTab === "temp") {
      setTab(initialTab);
    }
  }, [initialTab]);

  // Tab 1: Multi-burner timers
  const [timers, setTimers] = useState<TimerItem[]>([
    { id: "t-1", label: "青菜焯水", totalSeconds: 90, remaining: 90, running: false, deadline: null, done: false },
    { id: "t-2", label: "蒸水蛋", totalSeconds: 480, remaining: 480, running: false, deadline: null, done: false },
  ]);
  const [customLabel, setCustomLabel] = useState("");
  const [customMins, setCustomMins] = useState(5);
  const [customSecs, setCustomSecs] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  useEffect(() => {
    const hasRunning = timers.some((t) => t.running);
    if (!hasRunning) return;
    const interval = window.setInterval(() => {
      const now = Date.now();
      let dinged = false;
      setTimers((prev) =>
        prev.map((timer) => {
          if (!timer.running || timer.deadline === null) return timer;
          const left = Math.max(0, Math.ceil((timer.deadline - now) / 1000));
          if (left === 0 && !timer.done) {
            dinged = true;
            return { ...timer, remaining: 0, running: false, deadline: null, done: true };
          }
          return { ...timer, remaining: left };
        }),
      );
      if (dinged && soundRef.current) playGentleChime();
    }, 200);
    return () => window.clearInterval(interval);
  }, [timers]);

  function addTimer(label: string, totalSeconds: number) {
    if (totalSeconds <= 0) return;
    setTimers((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: label.trim() || `灶头计时 ${prev.length + 1}`,
        totalSeconds,
        remaining: totalSeconds,
        running: false,
        deadline: null,
        done: false,
      },
    ]);
  }

  function toggleTimer(id: string) {
    setTimers((prev) =>
      prev.map((timer) => {
        if (timer.id !== id) return timer;
        if (timer.running) {
          const left = timer.deadline ? Math.max(0, Math.ceil((timer.deadline - Date.now()) / 1000)) : timer.remaining;
          return { ...timer, remaining: left, running: false, deadline: null };
        }
        const start = timer.remaining === 0 ? timer.totalSeconds : timer.remaining;
        return { ...timer, remaining: start, running: true, deadline: Date.now() + start * 1000, done: false };
      }),
    );
  }

  function resetTimer(id: string) {
    setTimers((prev) =>
      prev.map((timer) =>
        timer.id === id ? { ...timer, remaining: timer.totalSeconds, running: false, deadline: null, done: false } : timer,
      ),
    );
  }

  // Tab 2: Seasoning calculator
  const [formulaId, setFormulaId] = useState(seasoningFormulas[0].id);
  const [weightGrams, setWeightGrams] = useState(250);
  const currentFormula = seasoningFormulas.find((f) => f.id === formulaId) ?? seasoningFormulas[0];
  const formulaRatio = weightGrams / currentFormula.baseGrams;

  // Tab 3: Recipe serving scaler + unit converter
  const [selectedRecipeId, setSelectedRecipeId] = useState(recipes[0]?.id ?? "");
  const selectedRecipe = useMemo(
    () => recipes.find((r) => r.id === selectedRecipeId) ?? recipes[0],
    [recipes, selectedRecipeId],
  );
  const [targetServings, setTargetServings] = useState(selectedRecipe?.servings ?? 2);
  const [scaleStatus, setScaleStatus] = useState("");
  const [celsius, setCelsius] = useState(74);

  const scaledIngredients = useMemo(() => {
    if (!selectedRecipe) return [];
    const ratio = targetServings / Math.max(1, selectedRecipe.servings);
    return selectedRecipe.ingredients.map((item) => ({
      name: item.name,
      amount: scaleAmountText(item.amount, ratio),
    }));
  }, [selectedRecipe, targetServings]);

  const tabs: { id: ToolTab; label: string; icon: IconName }[] = [
    { id: "timers", label: "多灶头计时器", icon: "clock" },
    { id: "seasoning", label: "调味比例换算", icon: "scale" },
    { id: "scale", label: "份量与单位换算", icon: "utensils" },
    { id: "temp", label: "安全温度与火候", icon: "thermometer" },
  ];

  return (
    <div className="tools-page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">KITCHEN PRACTICE STUDIO</span>
          <h1>
            厨房工具箱<span className="heading-dot">。</span>
          </h1>
          <p>站在灶台边随时打开：同步管理多口锅的计时、按克重换算调味、按人数缩放菜谱食材与核对安全熟度。</p>
        </div>
      </div>

      <div className="practice-tabs" role="tablist" aria-label="厨房工具切换">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "active" : ""}
            onClick={() => setTab(item.id)}
          >
            <Icon name={item.icon} size={16} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {tab === "timers" && (
        <section className="practice-panel">
          <div className="tool-heading">
            <div>
              <span className="eyebrow">MULTI-BURNER TIMERS</span>
              <h2>多灶头同步计时台</h2>
            </div>
            <button
              type="button"
              className={`button small ${soundEnabled ? "outline" : "secondary"}`}
              onClick={() => setSoundEnabled((v) => !v)}
            >
              <Icon name="bell" size={14} /> {soundEnabled ? "到点提示音：开" : "到点提示音：关"}
            </button>
          </div>

          <div className="preset-strip">
            <span className="preset-label">常用快捷计时：</span>
            {timerPresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="preset-chip"
                onClick={() => addTimer(preset.label, preset.seconds)}
              >
                <Icon name="plus" size={12} /> {preset.label} ({formatClock(preset.seconds)})
              </button>
            ))}
          </div>

          <div className="timers-grid">
            {timers.map((timer) => {
              const pct = Math.round(((timer.totalSeconds - timer.remaining) / Math.max(1, timer.totalSeconds)) * 100);
              return (
                <article
                  key={timer.id}
                  className={`timer-card${timer.running ? " running" : ""}${timer.done ? " done" : ""}`}
                >
                  <div className="timer-card-head">
                    <strong>{timer.label}</strong>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`移除计时器 ${timer.label}`}
                      onClick={() => setTimers((prev) => prev.filter((item) => item.id !== timer.id))}
                    >
                      <Icon name="close" size={15} />
                    </button>
                  </div>
                  <div className="timer-digits">{formatClock(timer.remaining)}</div>
                  <div className="course-progress">
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  {timer.done && <p className="timer-alert">时间到！请立即检查锅里状态与熟度信号。</p>}
                  <div className="row-actions timer-card-actions">
                    <button type="button" className="button dark small" onClick={() => toggleTimer(timer.id)}>
                      <Icon name={timer.running ? "pause" : "play"} size={13} />
                      {timer.running ? "暂停" : timer.done ? "重新开始" : "开始"}
                    </button>
                    <button type="button" className="button outline small" onClick={() => resetTimer(timer.id)}>
                      <Icon name="reset" size={13} /> 重置
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <form
            className="custom-timer-form"
            onSubmit={(event) => {
              event.preventDefault();
              addTimer(customLabel, Math.max(0, customMins) * 60 + Math.max(0, customSecs));
              setCustomLabel("");
            }}
          >
            <input
              type="text"
              placeholder="新增计时名称（如：焖米饭）"
              value={customLabel}
              onChange={(event) => setCustomLabel(event.target.value)}
            />
            <label>
              <input
                type="number"
                min={0}
                max={120}
                value={customMins}
                onChange={(event) => setCustomMins(Number(event.target.value))}
              />
              分
            </label>
            <label>
              <input
                type="number"
                min={0}
                max={59}
                value={customSecs}
                onChange={(event) => setCustomSecs(Number(event.target.value))}
              />
              秒
            </label>
            <button type="submit" className="button primary small">
              <Icon name="plus" size={14} /> 添加计时器
            </button>
          </form>
        </section>
      )}

      {tab === "seasoning" && (
        <section className="practice-panel">
          <div className="tool-heading">
            <div>
              <span className="eyebrow">SEASONING RATIO CALCULATOR</span>
              <h2>家常调味比例换算台</h2>
            </div>
            <Link href="/cards" className="text-button">
              看全部速查卡 <Icon name="arrow" size={14} />
            </Link>
          </div>

          <div className="segmented" role="group" aria-label="选择味型">
            {seasoningFormulas.map((formula) => (
              <button
                key={formula.id}
                type="button"
                className={formulaId === formula.id ? "selected" : ""}
                onClick={() => {
                  setFormulaId(formula.id);
                  setWeightGrams(formula.baseGrams);
                }}
              >
                {formula.name}
              </button>
            ))}
          </div>

          <div className="seasoning-workspace">
            <div className="seasoning-control">
              <div className="seasoning-slider-head">
                <div>
                  <h3>{currentFormula.name}</h3>
                  <p className="muted">{currentFormula.subtitle}</p>
                </div>
                <strong className="weight-readout">
                  {weightGrams}
                  <small>g 主食材</small>
                </strong>
              </div>
              <input
                type="range"
                min={100}
                max={750}
                step={25}
                value={weightGrams}
                aria-label="主食材克重"
                onChange={(event) => setWeightGrams(Number(event.target.value))}
              />
              <div className="slider-ticks">
                <span>100g（1人小份）</span>
                <span>250g（标准 2 人份）</span>
                <span>500g（家庭份）</span>
                <span>750g</span>
              </div>
            </div>

            <div className="seasoning-result-grid">
              {currentFormula.items.map((item) => {
                const scaled = item.baseAmount * formulaRatio;
                const converted = explainSeasoningAmount(item.name, scaled, item.unit);
                return (
                  <div key={item.name} className="seasoning-item-card">
                    <span>{item.name}</span>
                    <strong>
                      {formatSmartNumber(scaled)} <small>{item.unit}</small>
                    </strong>
                    {converted && <em className="seasoning-converted">{converted}</em>}
                  </div>
                );
              })}
            </div>

            <div className="gentle-tip compact-tip">
              <Icon name="sparkles" size={18} />
              <div>
                <strong>试味提醒</strong>
                <p>{currentFormula.tip}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {tab === "scale" && selectedRecipe && (
        <section className="practice-panel">
          <div className="tool-heading">
            <div>
              <span className="eyebrow">SERVINGS &amp; UNIT CONVERTER</span>
              <h2>菜谱份量缩放与厨房单位换算</h2>
            </div>
          </div>

          <div className="scale-grid">
            <div className="scale-card">
              <h3>按用餐人数缩放任意菜谱</h3>
              <div className="field">
                <label htmlFor="tool-recipe-select">选择菜谱</label>
                <select
                  id="tool-recipe-select"
                  value={selectedRecipe.id}
                  onChange={(event) => {
                    const next = recipes.find((r) => r.id === event.target.value);
                    setSelectedRecipeId(event.target.value);
                    if (next) setTargetServings(next.servings);
                    setScaleStatus("");
                  }}
                >
                  {recipes.map((recipe) => (
                    <option key={recipe.id} value={recipe.id}>
                      {recipe.title}（原 {recipe.servings} 人份 · {recipe.timeMinutes} 分钟）
                    </option>
                  ))}
                </select>
              </div>

              <div className="servings-picker">
                <span>目标人数：</span>
                {[1, 2, 3, 4, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={targetServings === n ? "active" : ""}
                    onClick={() => {
                      setTargetServings(n);
                      setScaleStatus("");
                    }}
                  >
                    {n} 人份
                  </button>
                ))}
              </div>

              <dl className="ingredient-list scaled-list">
                {scaledIngredients.map((item) => (
                  <div key={item.name}>
                    <dt>{item.name}</dt>
                    <dd>{item.amount}</dd>
                  </div>
                ))}
              </dl>

              <div className="row-actions scale-actions">
                <button
                  type="button"
                  className="button dark small"
                  disabled={!ready}
                  onClick={() => {
                    const added = addIngredients(selectedRecipe.id, scaledIngredients);
                    if (added !== null) {
                      setScaleStatus(added ? `已将缩放后的 ${added} 项食材加入购物清单。` : "这些食材已在清单中。");
                    }
                  }}
                >
                  <Icon name="bag" size={14} /> 加入购物清单
                </button>
                <Link href={`/recipes/${selectedRecipe.id}`} className="button outline small">
                  打开菜谱详情 <Icon name="arrow" size={14} />
                </Link>
              </div>
              {scaleStatus && (
                <p className="inline-status" role="status">
                  {scaleStatus}
                </p>
              )}
            </div>

            <div className="scale-card unit-card">
              <h3>常用量勺与温度速换</h3>
              <ul className="unit-list">
                <li>
                  <span>1 汤匙 (tbsp)</span>
                  <strong>15 mL = 3 茶匙</strong>
                </li>
                <li>
                  <span>1 茶匙 (tsp)</span>
                  <strong>5 mL ≈ 5 g 水 / 6 g 细盐</strong>
                </li>
                <li>
                  <span>1/4 平茶匙细盐</span>
                  <strong>约 1.5 g（250g 青菜起点）</strong>
                </li>
                <li>
                  <span>1 标准量杯 (cup)</span>
                  <strong>240 mL</strong>
                </li>
              </ul>

              <div className="temp-converter">
                <label htmlFor="celsius-input">摄氏度 (°C) ↔ 华氏度 (°F)</label>
                <div className="temp-conv-row">
                  <input
                    id="celsius-input"
                    type="number"
                    value={celsius}
                    onChange={(event) => setCelsius(Number(event.target.value))}
                  />
                  <span>°C =</span>
                  <strong>{Math.round((celsius * 9) / 5 + 32)} °F</strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {tab === "temp" && (
        <section className="practice-panel">
          <div className="tool-heading">
            <div>
              <span className="eyebrow">SAFE INTERNAL TEMPERATURES</span>
              <h2>安全中心温度与熟度对照表</h2>
            </div>
            <Link href="/safety" className="text-button">
              阅读完整厨房安全指南 <Icon name="arrow" size={14} />
            </Link>
          </div>

          <div className="temp-guide-grid">
            {tempGuide.map((item) => (
              <article key={item.name} className={`temp-card ${item.tone}`}>
                <div className="temp-card-top">
                  <strong>{item.name}</strong>
                  <span className="temp-badge">
                    {item.tempC <= 4 ? `≤ ${item.tempC}°C` : `≥ ${item.tempC}°C`}
                  </span>
                </div>
                <div className="temp-bar-track">
                  <span className="temp-bar-fill" style={{ width: `${item.bar}%` }} />
                </div>
                <p>{item.note}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
