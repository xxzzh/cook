"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { explainSeasoningAmount } from "@/lib/units";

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

function formatSmartNumber(value: number): string {
  const rounded = Math.round(value * 4) / 4;
  if (rounded <= 0.125) return "1/8";
  if (Math.abs(rounded - 0.25) < 0.01) return "1/4";
  if (Math.abs(rounded - 0.5) < 0.01) return "1/2";
  if (Math.abs(rounded - 0.75) < 0.01) return "3/4";
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(1).replace(/\.0$/, "");
}

export function SeasoningCalculator() {
  const [formulaId, setFormulaId] = useState(seasoningFormulas[0].id);
  const [weightGrams, setWeightGrams] = useState(250);
  const currentFormula = seasoningFormulas.find((f) => f.id === formulaId) ?? seasoningFormulas[0];
  const formulaRatio = weightGrams / currentFormula.baseGrams;

  return (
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
  );
}
