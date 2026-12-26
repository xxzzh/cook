"use client";

import Image from "next/image";
import Link from "next/link";
import { memo } from "react";
import { Icon } from "@/components/icon";
import { MultiDishCookTrigger } from "@/components/multi-dish-cook-mode";
import type { PlannerRecipe } from "@/components/weekly-planner";
import { tutorialThumb } from "@/data/tutorials";
import { evaluateRecipeEquipment } from "@/lib/equipment";
import { getDietaryTags, type DietaryTag, type SmartPlannerCandidate } from "@/lib/meal-planner-engine";
import type { MultiDishInput } from "@/lib/multi-dish-orchestrator";
import type { NutritionEstimate } from "@/lib/nutrition";
import { dayKeys } from "@/lib/storage";
import type { CustomRecipe, DayKey, KitchenEquipment, WeeklyPlan } from "@/lib/types";

export const plannerDayLabels: Record<DayKey, { short: string; full: string; sub: string }> = {
  mon: { short: "周一", full: "星期一", sub: "开工节奏" },
  tue: { short: "周二", full: "星期二", sub: "营养均衡" },
  wed: { short: "周三", full: "星期三", sub: "周中换口味" },
  thu: { short: "周四", full: "星期四", sub: "轻盈不腻" },
  fri: { short: "周五", full: "星期五", sub: "轻松收尾" },
  sat: { short: "周六", full: "星期六", sub: "周末自在做" },
  sun: { short: "周日", full: "星期日", sub: "暖胃犒劳" },
};

const tagBadges: Partial<Record<DietaryTag, string>> = {
  "fat-loss": "减脂",
  "low-oil": "少油",
  "weight-control": "控体重",
};

export const WeekBoard = memo(function WeekBoard({
  weeklyPlan,
  builtInMap,
  customMap,
  candidateMap,
  nutritionMap,
  equipment,
  ready,
  onRerollDay,
  onOpenPicker,
  onRemoveDish,
}: {
  weeklyPlan: WeeklyPlan;
  builtInMap: Map<string, PlannerRecipe>;
  customMap: Map<string, CustomRecipe>;
  candidateMap: Map<string, SmartPlannerCandidate>;
  nutritionMap: Map<string, NutritionEstimate>;
  equipment: KitchenEquipment;
  ready: boolean;
  onRerollDay: (day: DayKey) => void;
  onOpenPicker: (day: DayKey) => void;
  onRemoveDish: (day: DayKey, id: string) => void;
}) {
  return (
    <div className="week-grid">
      {dayKeys.map((day) => {
        const dayIds = weeklyPlan[day];
        const meta = plannerDayLabels[day];
        const dayKcal = dayIds.reduce((sum, id) => sum + (nutritionMap.get(id)?.perServingKcal ?? 0), 0);
        const dayProtein = dayIds.reduce((sum, id) => sum + (nutritionMap.get(id)?.perServingProteinG ?? 0), 0);
        const dayCarbs = dayIds.reduce((sum, id) => sum + (nutritionMap.get(id)?.perServingCarbsG ?? 0), 0);
        const dayFat = dayIds.reduce((sum, id) => sum + (nutritionMap.get(id)?.perServingFatG ?? 0), 0);
        const dayBuiltInIds = dayIds.filter((id) => builtInMap.has(id));
        const dayCustomDishes: MultiDishInput[] = dayIds
          .map((id) => customMap.get(id))
          .filter((c): c is CustomRecipe => Boolean(c))
          .map((c) => ({
            id: c.id,
            title: c.title,
            timeMinutes: c.timeMinutes,
            servings: c.servings,
            ingredients: c.ingredients,
            steps: c.steps.map((s, idx) => ({
              phase: s.phase || `第 ${idx + 1} 步`,
              text: s.text,
              successSignal: s.successSignal || "达到预期熟度即可。",
              timerSeconds: s.timerSeconds,
            })),
          }));

        return (
          <section key={day} className="panel day-card" aria-label={meta.full}>
            <div className="day-card-head">
              <div>
                <strong>{meta.short}</strong>
                <small>{meta.sub}</small>
                {dayIds.length > 0 && (
                  <span className="day-nutrition-pill">
                    {dayKcal} kcal · 蛋 {dayProtein}g · 碳 {dayCarbs}g · 脂 {dayFat}g
                  </span>
                )}
              </div>
              <div className="day-head-actions">
                <button
                  type="button"
                  className="subtle-button"
                  disabled={!ready}
                  title={`按当前系列和锅具为${meta.short}智能换一组菜`}
                  onClick={() => onRerollDay(day)}
                >
                  <Icon name="shuffle" size={13} /> 换这天
                </button>
                <button
                  type="button"
                  className="button outline small"
                  disabled={!ready}
                  onClick={() => onOpenPicker(day)}
                >
                  <Icon name="plus" size={13} /> 自选
                </button>
              </div>
            </div>

            {dayIds.length === 0 ? (
              <p className="day-empty">暂未排菜，点「自选」手动挑菜，或点「换这天」智能填满</p>
            ) : (
              <ul className="day-dish-list">
                {dayIds.map((id) => {
                  const builtIn = builtInMap.get(id);
                  const custom = customMap.get(id);
                  const candidate = candidateMap.get(id);
                  const title = builtIn?.title ?? custom?.title ?? "已移除菜谱";
                  const time = builtIn?.timeMinutes ?? custom?.timeMinutes ?? 15;
                  const href = builtIn ? `/recipes/${id}` : "/my-recipes";
                  const equipCheck = builtIn ? evaluateRecipeEquipment(builtIn, equipment) : null;
                  const nut = nutritionMap.get(id);
                  const tags = candidate
                    ? getDietaryTags(candidate)
                        .map((t) => tagBadges[t])
                        .filter(Boolean)
                        .slice(0, 2)
                    : [];

                  return (
                    <li key={id} className="day-dish-item">
                      <Link href={href} className="day-dish-link">
                        {builtIn ? (
                          <span className="day-dish-thumb">
                            <Image src={tutorialThumb(builtIn.illustration)} alt="" fill sizes="48px" loading="lazy" />
                          </span>
                        ) : (
                          <span className="day-dish-thumb custom-thumb">
                            <Icon name="utensils" size={16} />
                          </span>
                        )}
                        <span className="day-dish-copy">
                          <strong>{title}</strong>
                          <small>
                            {builtIn ? builtIn.categoryTitle : "私房菜"} · {time} 分钟
                            {nut && ` · ${nut.perServingKcal} kcal`}
                            {tags.length > 0 && ` · ${tags.join("/")}`}
                          </small>
                          {equipCheck && !equipCheck.compatible && (
                            <span className="equip-missing-inline">
                              <Icon name="warning" size={11} /> 缺 {equipCheck.missingRequired.join("、")}
                            </span>
                          )}
                        </span>
                      </Link>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`从${meta.short}移除${title}`}
                        onClick={() => onRemoveDish(day, id)}
                      >
                        <Icon name="close" size={14} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {dayBuiltInIds.length + dayCustomDishes.length >= 2 && (
              <div className="day-orchestrate-foot">
                <MultiDishCookTrigger
                  recipeIds={dayBuiltInIds}
                  customDishes={dayCustomDishes}
                  label="统筹同时做这天"
                  variant="small"
                />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
});
