"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import type { ToolRecipe } from "@/components/kitchen-tools";
import { kitchenActions, useKitchenReady } from "@/lib/storage";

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

export function ServingsUnitScaler({ recipes }: { recipes: readonly ToolRecipe[] }) {
  const ready = useKitchenReady();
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

  if (!selectedRecipe) return null;

  return (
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
                const added = kitchenActions.addIngredients(selectedRecipe.id, scaledIngredients);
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
  );
}
