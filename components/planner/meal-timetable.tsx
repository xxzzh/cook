"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { MultiDishCookTrigger } from "@/components/multi-dish-cook-mode";
import { plannerDayLabels } from "@/components/planner/week-board";
import type { PlannerRecipe } from "@/components/weekly-planner";
import { tutorialThumb } from "@/data/tutorials";
import { evaluateRecipeEquipment } from "@/lib/equipment";
import type { MultiDishInput } from "@/lib/multi-dish-orchestrator";
import type { NutritionEstimate } from "@/lib/nutrition";
import { dayKeys } from "@/lib/storage";
import type { CustomRecipe, DayKey, KitchenEquipment, WeeklyPlan } from "@/lib/types";

const slotLabels = [
  { label: "第 1 道", sub: "主菜 / 蛋白" },
  { label: "第 2 道", sub: "时蔬 / 搭配" },
  { label: "第 3 道", sub: "汤品 / 加餐" },
];

function calcMacroEnergyShare(proteinG: number, carbsG: number, fatG: number) {
  const pKcal = proteinG * 4;
  const cKcal = carbsG * 4;
  const fKcal = fatG * 9;
  const sum = pKcal + cKcal + fKcal;
  if (sum <= 0) return { pPct: 0, cPct: 0, fPct: 0 };
  const pPct = Math.round((pKcal / sum) * 100);
  const cPct = Math.round((cKcal / sum) * 100);
  const fPct = Math.max(0, 100 - pPct - cPct);
  return { pPct, cPct, fPct };
}

export const MealTimetable = memo(function MealTimetable({
  weeklyPlan,
  builtInMap,
  customMap,
  nutritionMap,
  equipment,
  ready,
  onRerollDay,
  onOpenPicker,
  onStartReplace,
  onRemoveDish,
}: {
  weeklyPlan: WeeklyPlan;
  builtInMap: Map<string, PlannerRecipe>;
  customMap: Map<string, CustomRecipe>;
  nutritionMap: Map<string, NutritionEstimate>;
  equipment: KitchenEquipment;
  ready: boolean;
  onRerollDay: (day: DayKey) => void;
  onOpenPicker: (day: DayKey) => void;
  onStartReplace: (day: DayKey, oldId: string, oldTitle: string) => void;
  onRemoveDish: (day: DayKey, id: string) => void;
}) {
  const [scaleMode, setScaleMode] = useState<"per-person" | "whole-table">("per-person");
  const tableServings = Math.max(1, equipment.servingsScale || 2);
  const mult = scaleMode === "whole-table" ? tableServings : 1;

  const maxSlots = useMemo(() => {
    const longest = dayKeys.reduce((max, day) => Math.max(max, weeklyPlan[day].length), 0);
    return Math.max(3, Math.min(6, longest + (longest >= 3 && longest < 6 ? 1 : 0)));
  }, [weeklyPlan]);

  const slotIndexes = useMemo(() => Array.from({ length: maxSlots }, (_, i) => i), [maxSlots]);

  const dailyTotals = useMemo(() => {
    const map = {} as Record<
      DayKey,
      {
        kcal: number;
        protein: number;
        carbs: number;
        fat: number;
        minutes: number;
        count: number;
        builtInIds: string[];
        customDishes: MultiDishInput[];
      }
    >;
    for (const day of dayKeys) {
      let kcal = 0;
      let protein = 0;
      let carbs = 0;
      let fat = 0;
      let minutes = 0;
      const builtInIds: string[] = [];
      const customDishes: MultiDishInput[] = [];

      for (const id of weeklyPlan[day]) {
        const nut = nutritionMap.get(id);
        if (nut) {
          kcal += nut.perServingKcal * mult;
          protein += nut.perServingProteinG * mult;
          carbs += nut.perServingCarbsG * mult;
          fat += nut.perServingFatG * mult;
        }
        const builtIn = builtInMap.get(id);
        const custom = customMap.get(id);
        if (builtIn) {
          minutes += builtIn.timeMinutes;
          builtInIds.push(id);
        } else if (custom) {
          minutes += custom.timeMinutes;
          customDishes.push({
            id: custom.id,
            title: custom.title,
            timeMinutes: custom.timeMinutes,
            servings: custom.servings,
            ingredients: custom.ingredients,
            steps: custom.steps.map((s, idx) => ({
              phase: s.phase || `第 ${idx + 1} 步`,
              text: s.text,
              successSignal: s.successSignal || "达到预期熟度即可。",
              timerSeconds: s.timerSeconds,
            })),
          });
        }
      }

      map[day] = {
        kcal: Math.round(kcal),
        protein: Math.round(protein),
        carbs: Math.round(carbs),
        fat: Math.round(fat),
        minutes,
        count: weeklyPlan[day].length,
        builtInIds,
        customDishes,
      };
    }
    return map;
  }, [weeklyPlan, nutritionMap, builtInMap, customMap, mult]);

  const weeklyGrand = useMemo(() => {
    let kcal = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    let minutes = 0;
    let dishes = 0;
    let activeDays = 0;
    for (const day of dayKeys) {
      const d = dailyTotals[day];
      kcal += d.kcal;
      protein += d.protein;
      carbs += d.carbs;
      fat += d.fat;
      minutes += d.minutes;
      dishes += d.count;
      if (d.count > 0) activeDays++;
    }
    const share = calcMacroEnergyShare(protein, carbs, fat);
    return {
      kcal,
      protein,
      carbs,
      fat,
      minutes,
      dishes,
      activeDays,
      avgKcal: activeDays ? Math.round(kcal / activeDays) : 0,
      avgProtein: activeDays ? Math.round(protein / activeDays) : 0,
      avgCarbs: activeDays ? Math.round(carbs / activeDays) : 0,
      avgFat: activeDays ? Math.round(fat / activeDays) : 0,
      share,
    };
  }, [dailyTotals]);

  return (
    <section className="panel timetable-panel" aria-label="周一至周日餐食营养课表">
      <div className="timetable-head">
        <div>
          <span className="eyebrow">WEEKLY MEAL TIMETABLE · LIVE MACRO CALCULATOR</span>
          <h3>周一至周日 · 餐食与热量课表</h3>
          <p className="muted">
            点任意菜品旁的「替换 / 删除」或空白格「+ 添菜」，单日小计与整周总热量、三大营养素将实时重算。
          </p>
        </div>

        <div className="timetable-head-controls">
          <div className="pill-options" role="group" aria-label="热量统计口径">
            <button
              type="button"
              className={scaleMode === "per-person" ? "active" : ""}
              onClick={() => setScaleMode("per-person")}
            >
              单人摄入
            </button>
            <button
              type="button"
              className={scaleMode === "whole-table" ? "active" : ""}
              onClick={() => setScaleMode("whole-table")}
            >
              整桌 {tableServings} 人总计
            </button>
          </div>
          <div className="tt-legend" aria-hidden="true">
            <span className="tt-legend-dot protein">蛋白</span>
            <span className="tt-legend-dot carbs">碳水</span>
            <span className="tt-legend-dot fat">脂肪</span>
          </div>
        </div>
      </div>

      <div className="timetable-scroll">
        <table className="timetable-table">
          <thead>
            <tr>
              <th scope="col" className="tt-sticky-col tt-corner">
                餐次 / 指标
              </th>
              {dayKeys.map((day) => {
                const meta = plannerDayLabels[day];
                const dTotal = dailyTotals[day];
                return (
                  <th key={day} scope="col" className="tt-day-th">
                    <div className="tt-day-th-inner">
                      <div>
                        <strong>{meta.short}</strong>
                        <small>{dTotal.count > 0 ? `${dTotal.count} 道 · ${dTotal.minutes}分` : meta.sub}</small>
                      </div>
                      <button
                        type="button"
                        className="tt-mini-icon-btn"
                        disabled={!ready}
                        title={`为${meta.short}智能换一组菜`}
                        aria-label={`为${meta.short}智能换一组菜`}
                        onClick={() => onRerollDay(day)}
                      >
                        <Icon name="shuffle" size={13} />
                      </button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {slotIndexes.map((slotIdx) => {
              const slotMeta = slotLabels[slotIdx] ?? {
                label: `第 ${slotIdx + 1} 道`,
                sub: "加菜 / 扩展",
              };
              return (
                <tr key={slotIdx}>
                  <th scope="row" className="tt-sticky-col tt-slot-th">
                    <strong>{slotMeta.label}</strong>
                    <small>{slotMeta.sub}</small>
                  </th>

                  {dayKeys.map((day) => {
                    const dishId = weeklyPlan[day][slotIdx];
                    const meta = plannerDayLabels[day];

                    if (!dishId) {
                      return (
                        <td key={`${day}-${slotIdx}`} className="tt-cell tt-cell-empty">
                          <button
                            type="button"
                            className="tt-empty-btn"
                            disabled={!ready}
                            onClick={() => onOpenPicker(day)}
                          >
                            <Icon name="plus" size={14} />
                            <span>添一道菜</span>
                          </button>
                        </td>
                      );
                    }

                    const builtIn = builtInMap.get(dishId);
                    const custom = customMap.get(dishId);
                    const title = builtIn?.title ?? custom?.title ?? "已移除菜谱";
                    const time = builtIn?.timeMinutes ?? custom?.timeMinutes ?? 15;
                    const href = builtIn ? `/recipes/${dishId}` : "/my-recipes";
                    const equipCheck = builtIn ? evaluateRecipeEquipment(builtIn, equipment) : null;
                    const nut = nutritionMap.get(dishId);
                    const kcal = nut ? Math.round(nut.perServingKcal * mult) : 0;
                    const pro = nut ? Math.round(nut.perServingProteinG * mult) : 0;
                    const carb = nut ? Math.round(nut.perServingCarbsG * mult) : 0;
                    const fat = nut ? Math.round(nut.perServingFatG * mult) : 0;

                    return (
                      <td key={`${day}-${slotIdx}`} className="tt-cell">
                        <div className="tt-dish-card">
                          <div className="tt-dish-top">
                            <Link href={href} className="tt-dish-main">
                              {builtIn ? (
                                <span className="tt-dish-thumb">
                                  <Image
                                    src={tutorialThumb(builtIn.illustration)}
                                    alt=""
                                    fill
                                    sizes="36px"
                                    loading="lazy"
                                  />
                                </span>
                              ) : (
                                <span className="tt-dish-thumb custom-thumb">
                                  <Icon name="utensils" size={13} />
                                </span>
                              )}
                              <span className="tt-dish-title-wrap">
                                <strong>{title}</strong>
                                <small>{time} 分钟</small>
                              </span>
                            </Link>
                          </div>

                          <div className="tt-dish-macros" aria-label="本道菜营养参数">
                            <span className="tt-kcal-pill">{kcal} kcal</span>
                            <span className="tt-macro-chip protein">蛋 {pro}g</span>
                            <span className="tt-macro-chip carbs">碳 {carb}g</span>
                            <span className="tt-macro-chip fat">脂 {fat}g</span>
                          </div>

                          {equipCheck && !equipCheck.compatible && (
                            <span className="equip-missing-inline">
                              <Icon name="warning" size={11} /> 缺 {equipCheck.missingRequired.join("、")}
                            </span>
                          )}

                          <div className="tt-dish-actions">
                            <button
                              type="button"
                              className="tt-act-btn"
                              disabled={!ready}
                              title={`替换${meta.short}的「${title}」`}
                              onClick={() => onStartReplace(day, dishId, title)}
                            >
                              <Icon name="swap" size={12} /> 替换
                            </button>
                            <button
                              type="button"
                              className="tt-act-btn danger"
                              disabled={!ready}
                              aria-label={`从${meta.short}移除${title}`}
                              onClick={() => onRemoveDish(day, dishId)}
                            >
                              <Icon name="close" size={12} /> 移除
                            </button>
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr className="tt-subtotal-row">
              <th scope="row" className="tt-sticky-col tt-subtotal-th">
                <strong>单日合计</strong>
                <small>{scaleMode === "whole-table" ? `${tableServings} 人整桌` : "单人份量"}</small>
              </th>

              {dayKeys.map((day) => {
                const d = dailyTotals[day];
                const share = calcMacroEnergyShare(d.protein, d.carbs, d.fat);
                return (
                  <td key={`sum-${day}`} className="tt-subtotal-cell">
                    {d.count === 0 ? (
                      <span className="tt-sub-empty">当日未排菜</span>
                    ) : (
                      <div className="tt-sub-box">
                        <div className="tt-sub-kcal">
                          <strong>{d.kcal}</strong>
                          <small> kcal</small>
                        </div>
                        <div className="tt-sub-macros">
                          <span className="protein">蛋 {d.protein}g</span>
                          <span className="carbs">碳 {d.carbs}g</span>
                          <span className="fat">脂 {d.fat}g</span>
                        </div>
                        <div
                          className="tt-macro-bar"
                          title={`热量构成：蛋白 ${share.pPct}% · 碳水 ${share.cPct}% · 脂肪 ${share.fPct}%`}
                        >
                          <span className="bar-protein" style={{ width: `${share.pPct}%` }} />
                          <span className="bar-carbs" style={{ width: `${share.cPct}%` }} />
                          <span className="bar-fat" style={{ width: `${share.fPct}%` }} />
                        </div>
                        {d.builtInIds.length + d.customDishes.length >= 2 && (
                          <div className="tt-sub-cook">
                            <MultiDishCookTrigger
                              recipeIds={d.builtInIds}
                              customDishes={d.customDishes}
                              label="统筹做这天"
                              variant="small"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Live Weekly Grand Totals & Daily Averages */}
      <div className="tt-weekly-summary" aria-label="整周营养参数总和与日均统计">
        <div className="tt-summary-block">
          <div className="tt-summary-head">
            <strong>
              整周 7 天参数总和
              <small>
                （{weeklyGrand.dishes} 道菜 · 覆盖 {weeklyGrand.activeDays} 天 ·{" "}
                {scaleMode === "whole-table" ? `整桌 ${tableServings} 人` : "单人摄入"}）
              </small>
            </strong>
            {weeklyGrand.kcal > 0 && (
              <span className="tt-share-text">
                热量比例：蛋白 {weeklyGrand.share.pPct}% · 碳水 {weeklyGrand.share.cPct}% · 脂肪{" "}
                {weeklyGrand.share.fPct}%
              </span>
            )}
          </div>
          <div className="tt-summary-kpis">
            <div className="tt-kpi highlight">
              <span>总热量</span>
              <strong>
                {weeklyGrand.kcal.toLocaleString()}
                <small> kcal</small>
              </strong>
              <em>日均 {weeklyGrand.avgKcal.toLocaleString()} kcal</em>
            </div>
            <div className="tt-kpi protein">
              <span>总蛋白质</span>
              <strong>
                {weeklyGrand.protein}
                <small> g</small>
              </strong>
              <em>日均 {weeklyGrand.avgProtein} g</em>
            </div>
            <div className="tt-kpi carbs">
              <span>总碳水</span>
              <strong>
                {weeklyGrand.carbs}
                <small> g</small>
              </strong>
              <em>日均 {weeklyGrand.avgCarbs} g</em>
            </div>
            <div className="tt-kpi fat">
              <span>总脂肪</span>
              <strong>
                {weeklyGrand.fat}
                <small> g</small>
              </strong>
              <em>日均 {weeklyGrand.avgFat} g</em>
            </div>
            <div className="tt-kpi">
              <span>累计烹饪时长</span>
              <strong>
                {weeklyGrand.minutes}
                <small> 分钟</small>
              </strong>
              <em>
                日均 {weeklyGrand.activeDays ? Math.round(weeklyGrand.minutes / weeklyGrand.activeDays) : 0}{" "}
                分钟
              </em>
            </div>
          </div>
          {weeklyGrand.kcal > 0 && (
            <div className="tt-macro-bar lg" aria-hidden="true">
              <span className="bar-protein" style={{ width: `${weeklyGrand.share.pPct}%` }} />
              <span className="bar-carbs" style={{ width: `${weeklyGrand.share.cPct}%` }} />
              <span className="bar-fat" style={{ width: `${weeklyGrand.share.fPct}%` }} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
});
