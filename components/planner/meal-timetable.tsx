"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { MultiDishCookTrigger } from "@/components/multi-dish-cook-mode";
import { plannerDayLabels } from "@/components/planner/week-board";
import type { PlannerRecipe } from "@/components/weekly-planner";
import { tutorialThumb } from "@/data/tutorials";
import type { SmartPlannerCandidate } from "@/lib/meal-planner-engine";
import type { MultiDishInput } from "@/lib/multi-dish-orchestrator";
import type { NutritionEstimate } from "@/lib/nutrition";
import {
  computeSharedNutritionSummary,
  evaluateEntryConflicts,
  mealSlotMeta,
  mealSlots,
} from "@/lib/shared-schedule-engine";
import { dayKeys } from "@/lib/storage";
import type {
  CustomRecipe,
  DayKey,
  KitchenEquipment,
  MealSlot,
  PlannedMealEntry,
  SharedWeeklySchedule,
} from "@/lib/types";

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
  schedule,
  builtInMap,
  customMap,
  candidateMap,
  nutritionMap,
  equipment,
  ready,
  onRerollDay,
  onOpenSlotPicker,
  onStartReplaceEntry,
  onToggleEntryEater,
  onSetEntryAllEaters,
  onAdjustEntryServings,
  onRemoveEntry,
  onRemoveConflictingEaters,
}: {
  schedule: SharedWeeklySchedule;
  builtInMap: Map<string, PlannerRecipe>;
  customMap: Map<string, CustomRecipe>;
  candidateMap: Map<string, SmartPlannerCandidate>;
  nutritionMap: Map<string, NutritionEstimate>;
  equipment: KitchenEquipment;
  ready: boolean;
  onRerollDay: (day: DayKey) => void;
  onOpenSlotPicker: (day: DayKey, slot: MealSlot, defaultEaters: string[]) => void;
  onStartReplaceEntry: (day: DayKey, slot: MealSlot, entry: PlannedMealEntry, oldTitle: string) => void;
  onToggleEntryEater: (day: DayKey, slot: MealSlot, entryId: string, memberId: string) => void;
  onSetEntryAllEaters: (day: DayKey, slot: MealSlot, entryId: string) => void;
  onAdjustEntryServings: (day: DayKey, slot: MealSlot, entryId: string, nextServings: number) => void;
  onRemoveEntry: (day: DayKey, slot: MealSlot, entryId: string) => void;
  onRemoveConflictingEaters: (day: DayKey, slot: MealSlot, entry: PlannedMealEntry, conflictIds: string[]) => void;
}) {
  const [filterMemberId, setFilterMemberId] = useState<string>("all");
  const activeFilter =
    filterMemberId !== "all" && schedule.members.some((m) => m.id === filterMemberId)
      ? filterMemberId
      : "all";

  const summary = useMemo(
    () => computeSharedNutritionSummary(schedule, nutritionMap, candidateMap, equipment),
    [schedule, nutritionMap, candidateMap, equipment],
  );

  const visibleMembers = useMemo(
    () =>
      activeFilter === "all"
        ? summary.byMember
        : summary.byMember.filter((m) => m.memberId === activeFilter),
    [summary.byMember, activeFilter],
  );

  const dayCookInputs = useMemo(() => {
    const result = {} as Record<DayKey, { builtInIds: string[]; customDishes: MultiDishInput[] }>;
    for (const day of dayKeys) {
      const seenBuiltIn = new Set<string>();
      const builtInIds: string[] = [];
      const customDishes: MultiDishInput[] = [];
      for (const slot of mealSlots) {
        for (const entry of schedule.days[day][slot]) {
          if (activeFilter !== "all" && !entry.eaters.includes(activeFilter)) continue;
          if (builtInMap.has(entry.recipeId)) {
            if (!seenBuiltIn.has(entry.recipeId)) {
              seenBuiltIn.add(entry.recipeId);
              builtInIds.push(entry.recipeId);
            }
          } else {
            const c = customMap.get(entry.recipeId);
            if (c) {
              customDishes.push({
                id: c.id,
                title: c.title,
                timeMinutes: c.timeMinutes,
                servings: entry.servings,
                ingredients: c.ingredients,
                steps: c.steps.map((s, idx) => ({
                  phase: s.phase || `第 ${idx + 1} 步`,
                  text: s.text,
                  successSignal: s.successSignal || "达到预期熟度即可。",
                  timerSeconds: s.timerSeconds,
                })),
              });
            }
          }
        }
      }
      result[day] = { builtInIds, customDishes };
    }
    return result;
  }, [schedule, activeFilter, builtInMap, customMap]);

  const allMemberIds = useMemo(() => schedule.members.map((m) => m.id), [schedule.members]);

  return (
    <section className="panel timetable-panel" aria-label="周一至周日早午晚多人餐食营养课表">
      <div className="timetable-head">
        <div>
          <span className="eyebrow">SHARED WEEKLY MEAL TIMETABLE · 早 / 午 / 晚 · LIVE MACROS</span>
          <h3>周一至周日 · 早/午/晚多人餐食课表</h3>
          <p className="muted">
            点每道菜上的成员标签（如 A / B / 全）即可原地切换「独享」或「合吃」，份数、忌口冲突预警与每人营养总和即时重算。
          </p>
        </div>

        <div className="timetable-head-controls">
          <div className="pill-options" role="group" aria-label="切换查看视角">
            <button
              type="button"
              className={activeFilter === "all" ? "active" : ""}
              onClick={() => setFilterMemberId("all")}
            >
              全员共享（{schedule.members.length}人）
            </button>
            {schedule.members.map((m) => (
              <button
                key={m.id}
                type="button"
                className={activeFilter === m.id ? "active" : ""}
                onClick={() => setFilterMemberId(m.id)}
              >
                <span className={`member-dot tone-${m.tone}`} aria-hidden="true" /> {m.name}
              </button>
            ))}
          </div>
          <div className="tt-legend" aria-hidden="true">
            <span className="tt-legend-dot protein">蛋白</span>
            <span className="tt-legend-dot carbs">碳水</span>
            <span className="tt-legend-dot fat">脂肪</span>
          </div>
        </div>
      </div>

      {summary.conflictCount > 0 && (
        <div className="tt-conflict-banner" role="alert">
          <Icon name="warning" size={16} />
          <span>
            当前课表检测到 <strong>{summary.conflictCount}</strong> 处忌口或锅具冲突（已在下方对应菜品卡片高亮标出，可一键移出冲突成员或替换菜品）。
          </span>
        </div>
      )}

      <div className="timetable-scroll">
        <table className="timetable-table">
          <thead>
            <tr>
              <th scope="col" className="tt-sticky-col tt-corner">
                餐次 / 指标
              </th>
              {dayKeys.map((day) => {
                const meta = plannerDayLabels[day];
                const dayEntriesCount = mealSlots.reduce(
                  (sum, slot) =>
                    sum +
                    schedule.days[day][slot].filter(
                      (e) => activeFilter === "all" || e.eaters.includes(activeFilter),
                    ).length,
                  0,
                );
                return (
                  <th key={day} scope="col" className="tt-day-th">
                    <div className="tt-day-th-inner">
                      <div>
                        <strong>{meta.short}</strong>
                        <small>{dayEntriesCount > 0 ? `${dayEntriesCount} 道安排` : meta.sub}</small>
                      </div>
                      <button
                        type="button"
                        className="tt-mini-icon-btn"
                        disabled={!ready}
                        title={`为${meta.short}重新排早/午/晚`}
                        aria-label={`为${meta.short}重新排早/午/晚`}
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
            {mealSlots.map((slot) => {
              const sMeta = mealSlotMeta[slot];
              return (
                <tr key={slot}>
                  <th scope="row" className={`tt-sticky-col tt-slot-th slot-${slot}`}>
                    <strong>{sMeta.label}</strong>
                    <small>{sMeta.sub}</small>
                  </th>

                  {dayKeys.map((day) => {
                    const rawEntries = schedule.days[day][slot];
                    const entries =
                      activeFilter === "all"
                        ? rawEntries
                        : rawEntries.filter((e) => e.eaters.includes(activeFilter));
                    const defaultPickerEaters =
                      activeFilter !== "all"
                        ? [activeFilter]
                        : slot === "dinner"
                          ? allMemberIds
                          : [schedule.members[0]?.id ?? "A"];

                    return (
                      <td key={`${day}-${slot}`} className={`tt-cell${entries.length === 0 ? " tt-cell-empty" : ""}`}>
                        <div className="tt-slot-stack">
                          {entries.map((entry) => {
                            const builtIn = builtInMap.get(entry.recipeId);
                            const custom = customMap.get(entry.recipeId);
                            const cand = candidateMap.get(entry.recipeId);
                            const title = builtIn?.title ?? custom?.title ?? "已移除菜谱";
                            const time = builtIn?.timeMinutes ?? custom?.timeMinutes ?? 15;
                            const href = builtIn ? `/recipes/${entry.recipeId}` : "/my-recipes";
                            const nut = nutritionMap.get(entry.recipeId);
                            const conflict = evaluateEntryConflicts(
                              entry,
                              cand,
                              schedule.members,
                              equipment,
                            );
                            const isAllEaters =
                              schedule.members.length > 1 &&
                              entry.eaters.length === schedule.members.length;

                            return (
                              <div
                                key={entry.entryId}
                                className={`tt-dish-card${!conflict.compatible ? " has-conflict" : ""}${isAllEaters ? " is-shared" : ""}`}
                              >
                                <div className="tt-dish-top">
                                  <Link href={href} className="tt-dish-main">
                                    {builtIn ? (
                                      <span className="tt-dish-thumb">
                                        <Image
                                          src={tutorialThumb(builtIn.illustration)}
                                          alt=""
                                          fill
                                          sizes="34px"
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
                                      <small>
                                        {time}分 · 做 {entry.servings} 份
                                      </small>
                                    </span>
                                  </Link>
                                </div>

                                {/* Inline Eaters Ownership Strip (click to toggle who eats this!) */}
                                <div className="tt-eaters-row" aria-label="这道菜谁吃">
                                  {schedule.members.map((m) => {
                                    const eating = entry.eaters.includes(m.id);
                                    return (
                                      <button
                                        key={m.id}
                                        type="button"
                                        disabled={!ready}
                                        className={`tt-eater-chip tone-${m.tone}${eating ? " active" : ""}`}
                                        title={
                                          eating
                                            ? `点击取消 ${m.name} 吃这道菜`
                                            : `点击让 ${m.name} 一起吃这道菜`
                                        }
                                        onClick={() =>
                                          onToggleEntryEater(day, slot, entry.entryId, m.id)
                                        }
                                      >
                                        {m.id}
                                      </button>
                                    );
                                  })}
                                  {schedule.members.length > 1 && (
                                    <button
                                      type="button"
                                      disabled={!ready}
                                      className={`tt-eater-chip all-chip${isAllEaters ? " active" : ""}`}
                                      title="设为全员合吃"
                                      onClick={() =>
                                        onSetEntryAllEaters(day, slot, entry.entryId)
                                      }
                                    >
                                      全员
                                    </button>
                                  )}
                                  <span className="tt-servings-stepper" title="调整实际烹饪/采购份数">
                                    <button
                                      type="button"
                                      disabled={!ready || entry.servings <= 1}
                                      aria-label="减少份数"
                                      onClick={() =>
                                        onAdjustEntryServings(
                                          day,
                                          slot,
                                          entry.entryId,
                                          entry.servings - 1,
                                        )
                                      }
                                    >
                                      -
                                    </button>
                                    <span>{entry.servings}份</span>
                                    <button
                                      type="button"
                                      disabled={!ready || entry.servings >= 12}
                                      aria-label="增加份数"
                                      onClick={() =>
                                        onAdjustEntryServings(
                                          day,
                                          slot,
                                          entry.entryId,
                                          entry.servings + 1,
                                        )
                                      }
                                    >
                                      +
                                    </button>
                                  </span>
                                </div>

                                {nut && (
                                  <div className="tt-dish-macros" aria-label="单人份营养参数">
                                    <span className="tt-kcal-pill">{nut.perServingKcal} kcal</span>
                                    <span className="tt-macro-chip protein">蛋 {nut.perServingProteinG}g</span>
                                    <span className="tt-macro-chip carbs">碳 {nut.perServingCarbsG}g</span>
                                    <span className="tt-macro-chip fat">脂 {nut.perServingFatG}g</span>
                                  </div>
                                )}

                                {/* Live Avoidance & Cookware Conflict Alerts */}
                                {conflict.conflictingMembers.length > 0 && (
                                  <div className="tt-conflict-box">
                                    <span>
                                      <Icon name="warning" size={11} />{" "}
                                      {conflict.conflictingMembers
                                        .map((c) => `${c.memberName}忌${c.matchedLabels.join("/")}`)
                                        .join("；")}
                                    </span>
                                    {entry.eaters.length > conflict.conflictingMembers.length && (
                                      <button
                                        type="button"
                                        className="tt-conflict-fix-btn"
                                        onClick={() =>
                                          onRemoveConflictingEaters(
                                            day,
                                            slot,
                                            entry,
                                            conflict.conflictingMembers.map((c) => c.memberId),
                                          )
                                        }
                                      >
                                        仅移出冲突人
                                      </button>
                                    )}
                                  </div>
                                )}

                                {conflict.missingCookware.length > 0 && (
                                  <span className="equip-missing-inline">
                                    <Icon name="warning" size={11} /> 缺 {conflict.missingCookware.join("、")}
                                  </span>
                                )}

                                <div className="tt-dish-actions">
                                  <button
                                    type="button"
                                    className="tt-act-btn"
                                    disabled={!ready}
                                    onClick={() => onStartReplaceEntry(day, slot, entry, title)}
                                  >
                                    <Icon name="swap" size={11} /> 替换
                                  </button>
                                  <button
                                    type="button"
                                    className="tt-act-btn danger"
                                    disabled={!ready}
                                    onClick={() => onRemoveEntry(day, slot, entry.entryId)}
                                  >
                                    <Icon name="close" size={11} /> 移除
                                  </button>
                                </div>
                              </div>
                            );
                          })}

                          <button
                            type="button"
                            className={`tt-empty-btn${entries.length > 0 ? " compact" : ""}`}
                            disabled={!ready}
                            onClick={() => onOpenSlotPicker(day, slot, defaultPickerEaters)}
                          >
                            <Icon name="plus" size={13} />
                            <span>{entries.length > 0 ? `加${sMeta.short}餐` : `添${sMeta.label}`}</span>
                          </button>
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
                <small>分成员实算</small>
              </th>

              {dayKeys.map((day) => {
                const cookData = dayCookInputs[day];
                const anyDish = visibleMembers.some((m) => m.byDay[day].dishCount > 0);
                return (
                  <td key={`sum-${day}`} className="tt-subtotal-cell">
                    {!anyDish ? (
                      <span className="tt-sub-empty">当日未排菜</span>
                    ) : (
                      <div className="tt-sub-members-list">
                        {visibleMembers.map((m) => {
                          const d = m.byDay[day];
                          const pct = m.dailyKcalTarget
                            ? Math.min(100, Math.round((d.kcal / m.dailyKcalTarget) * 100))
                            : 0;
                          const overTarget = d.kcal > m.dailyKcalTarget * 1.1;
                          return (
                            <div key={m.memberId} className="tt-sub-member-row">
                              <div className="tt-sub-member-top">
                                <span className="tt-sub-member-name">
                                  <span className={`member-dot tone-${m.tone}`} aria-hidden="true" />
                                  {m.memberName}
                                </span>
                                <strong className={overTarget ? "over-kcal" : ""}>
                                  {d.kcal}
                                  <small> kcal</small>
                                </strong>
                              </div>
                              <div className="tt-sub-macros">
                                <span className="protein">蛋{d.protein}</span>
                                <span className="carbs">碳{d.carbs}</span>
                                <span className="fat">脂{d.fat}</span>
                              </div>
                              <div
                                className="tt-target-track"
                                title={`${m.memberName} 目标 ${m.dailyKcalTarget} kcal（已达 ${pct}%）`}
                              >
                                <span
                                  className={`tt-target-fill tone-${m.tone}${overTarget ? " over" : ""}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}

                        {cookData.builtInIds.length + cookData.customDishes.length >= 2 && (
                          <div className="tt-sub-cook">
                            <MultiDishCookTrigger
                              recipeIds={cookData.builtInIds}
                              customDishes={cookData.customDishes}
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

      {/* Live Multi-Member Weekly Grand Totals */}
      <div className="tt-weekly-summary" aria-label="整周各成员营养总和与日均统计">
        <div className="tt-summary-head">
          <strong>
            整周 7 天分成员营养总和
            <small>
              （全厨房共 {summary.totalEntries} 项排餐 · 累计 {summary.totalServings} 人份采购 · 跨天复用率{" "}
              {summary.reuseRatePercent}%）
            </small>
          </strong>
          <span className={`tt-conflict-status${summary.conflictCount > 0 ? " warn" : " ok"}`}>
            {summary.conflictCount === 0 ? "✓ 0 忌口/锅具冲突" : `⚠ ${summary.conflictCount} 处冲突待处理`}
          </span>
        </div>

        <div className="tt-member-totals-grid">
          {visibleMembers.map((m) => {
            const share = calcMacroEnergyShare(m.totalProtein, m.totalCarbs, m.totalFat);
            return (
              <div key={m.memberId} className="tt-member-total-card">
                <div className="tt-member-total-top">
                  <span className="tt-member-total-name">
                    <span className={`member-dot tone-${m.tone}`} aria-hidden="true" />
                    <strong>{m.memberName}</strong>
                    <small>目标 {m.dailyKcalTarget} kcal/天</small>
                  </span>
                  <span className="tt-share-text">
                    蛋 {share.pPct}% · 碳 {share.cPct}% · 脂 {share.fPct}%
                  </span>
                </div>

                <div className="tt-member-total-kpis">
                  <div className="tt-mini-kpi highlight">
                    <span>整周总热量</span>
                    <strong>
                      {m.totalKcal.toLocaleString()}
                      <small> kcal</small>
                    </strong>
                    <em>日均 {m.avgDailyKcal.toLocaleString()} kcal</em>
                  </div>
                  <div className="tt-mini-kpi protein">
                    <span>总蛋白</span>
                    <strong>
                      {m.totalProtein}
                      <small> g</small>
                    </strong>
                    <em>日均 {m.avgDailyProtein} g</em>
                  </div>
                  <div className="tt-mini-kpi carbs">
                    <span>总碳水</span>
                    <strong>
                      {m.totalCarbs}
                      <small> g</small>
                    </strong>
                    <em>日均 {m.avgDailyCarbs} g</em>
                  </div>
                  <div className="tt-mini-kpi fat">
                    <span>总脂肪</span>
                    <strong>
                      {m.totalFat}
                      <small> g</small>
                    </strong>
                    <em>日均 {m.avgDailyFat} g</em>
                  </div>
                </div>

                {m.totalKcal > 0 && (
                  <div className="tt-macro-bar lg" aria-hidden="true">
                    <span className="bar-protein" style={{ width: `${share.pPct}%` }} />
                    <span className="bar-carbs" style={{ width: `${share.cPct}%` }} />
                    <span className="bar-fat" style={{ width: `${share.fPct}%` }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
