"use client";

import { Icon } from "@/components/icon";
import {
  curatedWeekTemplates,
  plannerSeriesList,
  type CuratedWeekTemplate,
  type PlannerSeriesId,
} from "@/lib/meal-planner-engine";
import type { RecipeCategoryId } from "@/lib/types";

export function SmartGeneratorPanel({
  seriesId,
  onSelectSeries,
  cuisineFilter,
  onSelectCuisine,
  dishesPerDay,
  onSelectDishesPerDay,
  maxTimeMinutes,
  onSelectMaxTime,
  avoidSpicy,
  onToggleAvoidSpicy,
  minimizeWaste,
  onToggleMinimizeWaste,
  includeCustom,
  onToggleIncludeCustom,
  customRecipeCount,
  matchedPoolCount,
  showTemplates,
  onToggleTemplates,
  ready,
  onSmartGenerate,
  onApplyTemplate,
}: {
  seriesId: PlannerSeriesId;
  onSelectSeries: (id: PlannerSeriesId) => void;
  cuisineFilter: "all" | RecipeCategoryId;
  onSelectCuisine: (c: "all" | RecipeCategoryId) => void;
  dishesPerDay: 1 | 2 | 3;
  onSelectDishesPerDay: (n: 1 | 2 | 3) => void;
  maxTimeMinutes: 0 | 15 | 20 | 30;
  onSelectMaxTime: (m: 0 | 15 | 20 | 30) => void;
  avoidSpicy: boolean;
  onToggleAvoidSpicy: (v: boolean) => void;
  minimizeWaste: boolean;
  onToggleMinimizeWaste: (v: boolean) => void;
  includeCustom: boolean;
  onToggleIncludeCustom: (v: boolean) => void;
  customRecipeCount: number;
  matchedPoolCount: number;
  showTemplates: boolean;
  onToggleTemplates: () => void;
  ready: boolean;
  onSmartGenerate: () => void;
  onApplyTemplate: (tpl: CuratedWeekTemplate) => void;
}) {
  const activeSeriesMeta =
    plannerSeriesList.find((item) => item.id === seriesId) ?? plannerSeriesList[0];

  return (
    <>
      <section className="panel smart-planner-panel" aria-labelledby="smart-planner-heading">
        <div className="smart-planner-head">
          <div>
            <span className="eyebrow">SMART MEAL GENERATOR · 8 SERIES</span>
            <h2 id="smart-planner-heading">智能排菜工作台（选系列 + 偏好，一键排满一周）</h2>
            <p className="muted">
              先选饮食系列，再叠加菜系、每日几道与耗时限制；系统会自动结合你勾选的锅具排菜，排完后每天都能手动微调。
            </p>
          </div>
          <span className="smart-pool-badge">
            当前可做匹配 <strong>{matchedPoolCount}</strong> 道菜
          </span>
        </div>

        <div className="series-grid" role="radiogroup" aria-label="饮食系列选择">
          {plannerSeriesList.map((series) => {
            const active = series.id === seriesId;
            return (
              <button
                key={series.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`series-pill-card${active ? " active" : ""}`}
                onClick={() => onSelectSeries(series.id)}
              >
                <span className="series-pill-badge">{series.badge}</span>
                <strong>{series.title}</strong>
                <small>{series.description}</small>
              </button>
            );
          })}
        </div>

        <div className="smart-controls-row">
          <div className="smart-control-group">
            <span className="chooser-filter-label">叠加菜系偏好</span>
            <div className="pill-options">
              {(
                [
                  ["all", "全菜系"],
                  ["chinese", "只要中餐"],
                  ["western", "只要西餐"],
                  ["japanese", "只要日餐"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={cuisineFilter === val ? "active" : ""}
                  onClick={() => onSelectCuisine(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="smart-control-group">
            <span className="chooser-filter-label">每天排几道</span>
            <div className="pill-options">
              {(
                [
                  [1, "1 道简餐"],
                  [2, "2 道一荤一素"],
                  [3, "3 道一荤一素一汤"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={dishesPerDay === val ? "active" : ""}
                  onClick={() => onSelectDishesPerDay(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="smart-control-group">
            <span className="chooser-filter-label">单菜耗时上限</span>
            <div className="pill-options">
              {(
                [
                  [0, "不限"],
                  [15, "≤15 分钟"],
                  [20, "≤20 分钟"],
                  [30, "≤30 分钟"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={maxTimeMinutes === val ? "active" : ""}
                  onClick={() => onSelectMaxTime(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="smart-footer-bar">
          <div className="smart-toggles">
            <label className="checkbox-pill">
              <input
                type="checkbox"
                checked={minimizeWaste}
                onChange={(e) => onToggleMinimizeWaste(e.target.checked)}
              />
              <span>食材高复用（少买不浪费）</span>
            </label>
            <label className="checkbox-pill">
              <input
                type="checkbox"
                checked={avoidSpicy}
                onChange={(e) => onToggleAvoidSpicy(e.target.checked)}
              />
              <span>不吃辣</span>
            </label>
            {customRecipeCount > 0 && (
              <label className="checkbox-pill">
                <input
                  type="checkbox"
                  checked={includeCustom}
                  onChange={(e) => onToggleIncludeCustom(e.target.checked)}
                />
                <span>纳入我的私房菜（{customRecipeCount} 道）</span>
              </label>
            )}
          </div>

          <div className="row-actions">
            <button type="button" className="button dark" disabled={!ready} onClick={onSmartGenerate}>
              <Icon name="shuffle" size={16} /> 智能排一周（{activeSeriesMeta.shortTitle}）
            </button>
            <button type="button" className="button outline" onClick={onToggleTemplates}>
              {showTemplates ? "收起精选周模板" : "展开 6 套精选周模板"}
            </button>
          </div>
        </div>
      </section>

      {showTemplates && (
        <section aria-label="一键套用精选主题周模板">
          <div className="section-top" style={{ marginBottom: 10 }}>
            <h3 className="template-section-heading">
              <Icon name="sparkles" size={16} /> 6 套精选主题周（自动按你的锅具替换不可做的菜）
            </h3>
            <span className="muted" style={{ fontSize: 12.5 }}>
              套用后依然可以对任意一天增删或单天重抽
            </span>
          </div>
          <div className="planner-templates">
            {curatedWeekTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className="template-card"
                disabled={!ready}
                onClick={() => onApplyTemplate(tpl)}
              >
                <span className="template-tag">{tpl.seriesLabel}</span>
                <strong>{tpl.title}</strong>
                <small>{tpl.desc}</small>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
