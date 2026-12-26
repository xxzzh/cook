"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { EquipmentConfirmModal, KitchenEquipmentBar } from "@/components/kitchen-equipment";
import { ManualPickerModal } from "@/components/planner/manual-picker-modal";
import { MealTimetable } from "@/components/planner/meal-timetable";
import { MemberBar } from "@/components/planner/member-bar";
import { SmartGeneratorPanel } from "@/components/planner/smart-generator-panel";
import { plannerDayLabels, WeekBoard } from "@/components/planner/week-board";
import { SyncShareModal } from "@/components/sync-share-modal";
import { evaluateRecipeEquipment, getMatchedAvoidances } from "@/lib/equipment";
import {
  filterCandidatesForOptions,
  generateSmartWeeklyPlan,
  plannerSeriesList,
  type CuratedWeekTemplate,
  type PlannerSeriesId,
  type SmartPlanOptions,
  type SmartPlannerCandidate,
} from "@/lib/meal-planner-engine";
import { estimateRecipeNutrition, type NutritionEstimate } from "@/lib/nutrition";
import {
  addOrMergeScheduleEntry,
  adjustEntryServings,
  applyConflictResolution,
  computeSharedNutritionSummary,
  generateSharedWeeklySchedule,
  mealSlotMeta,
  mealSlots,
  mergeSharedSchedules,
  removeMemberFromSchedule,
  removeScheduleEntry,
  replaceScheduleEntry,
  rerollSharedDay,
  setEntryEaters,
  toggleEntryEater,
  type SharedPatternId,
} from "@/lib/shared-schedule-engine";
import {
  decodeSharedScheduleShare,
  decodeWeeklyPlanShare,
  encodeSharedScheduleShare,
} from "@/lib/share-sync";
import { dayKeys, useKitchen } from "@/lib/storage";
import type {
  DayKey,
  Ingredient,
  KitchenEquipment,
  MealMember,
  MealSlot,
  PlannedMealEntry,
  RecipeCategoryId,
  WeeklyPlan,
} from "@/lib/types";

export type PlannerRecipe = {
  id: string;
  title: string;
  categoryId: RecipeCategoryId;
  categoryTitle: string;
  timeMinutes: number;
  difficulty: string;
  servings: number;
  illustration: string;
  ingredients: readonly Ingredient[];
  tools: readonly string[];
};

type PendingAction =
  | { type: "smart-generate" }
  | { type: "shared-generate" }
  | { type: "apply-template"; template: CuratedWeekTemplate }
  | { type: "export-shopping" }
  | null;

type PickerContext = {
  day: DayKey;
  slot: MealSlot;
  defaultEaters: string[];
  replacingEntry?: { entry: PlannedMealEntry; title: string };
} | null;

function WeeklyPlannerInner({ recipes }: { recipes: readonly PlannerRecipe[] }) {
  const searchParams = useSearchParams();
  const shareToken = searchParams.get("share") ?? "";

  const {
    state: { weeklyPlan, sharedSchedule, customRecipes, equipment },
    ready,
    removeRecipeFromDay,
    setWeeklyPlan,
    setSharedSchedule,
    setServingsScale,
    clearWeeklyPlan,
    addScaledIngredients,
  } = useKitchen();

  // Classic quick-generator controls (still available for 1-click template/series)
  const [seriesId, setSeriesId] = useState<PlannerSeriesId>("fat-loss");
  const [cuisineFilter, setCuisineFilter] = useState<"all" | RecipeCategoryId>("all");
  const [dishesPerDay, setDishesPerDay] = useState<1 | 2 | 3>(2);
  const [maxTimeMinutes, setMaxTimeMinutes] = useState<0 | 15 | 20 | 30>(0);
  const [avoidSpicy, setAvoidSpicy] = useState(false);
  const [minimizeWaste, setMinimizeWaste] = useState(true);
  const [includeCustom, setIncludeCustom] = useState(true);
  const [onlyDoable, setOnlyDoable] = useState(true);
  const [seed, setSeed] = useState(1);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showClassicGenerator, setShowClassicGenerator] = useState(false);

  // Multi-member shared planner controls
  const [sharedPattern, setSharedPattern] = useState<SharedPatternId>("lunch-solo-dinner-shared");
  const [includeBreakfast, setIncludeBreakfast] = useState(true);
  const [dinnerSharedDishes, setDinnerSharedDishes] = useState<1 | 2 | 3>(2);

  const [pickerCtx, setPickerCtx] = useState<PickerContext>(null);
  const [viewMode, setViewMode] = useState<"timetable" | "cards">("timetable");
  const [status, setStatus] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [syncOpen, setSyncOpen] = useState(false);
  const [dismissedShare, setDismissedShare] = useState(false);
  const [conflictChoices, setConflictChoices] = useState<
    Record<string, "keep-local" | "use-incoming" | "combine-both">
  >({});

  const recipeIdList = useMemo(() => recipes.map((r) => r.id), [recipes]);

  const incomingSharedV3 = useMemo(
    () => (shareToken && !dismissedShare ? decodeSharedScheduleShare(shareToken, recipeIdList) : null),
    [shareToken, dismissedShare, recipeIdList],
  );

  const incomingLegacy = useMemo(
    () =>
      shareToken && !dismissedShare && !incomingSharedV3
        ? decodeWeeklyPlanShare(shareToken, recipeIdList)
        : null,
    [shareToken, dismissedShare, incomingSharedV3, recipeIdList],
  );

  const mergePreview = useMemo(() => {
    if (!incomingSharedV3) return null;
    return mergeSharedSchedules(sharedSchedule, incomingSharedV3);
  }, [incomingSharedV3, sharedSchedule]);

  const builtInMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const customMap = useMemo(() => new Map(customRecipes.map((r) => [r.id, r])), [customRecipes]);

  const nutritionMap = useMemo(() => {
    const map = new Map<string, NutritionEstimate>();
    for (const r of recipes) map.set(r.id, estimateRecipeNutrition(r.ingredients, r.servings));
    for (const c of customRecipes) map.set(c.id, estimateRecipeNutrition(c.ingredients, c.servings));
    return map;
  }, [recipes, customRecipes]);

  const compatibleBuiltInCount = useMemo(
    () =>
      recipes.filter(
        (r) =>
          evaluateRecipeEquipment(r, equipment).compatible &&
          getMatchedAvoidances(
            { title: r.title, ingredientNames: r.ingredients.map((i) => i.name) },
            equipment.avoidances,
          ).length === 0,
      ).length,
    [recipes, equipment],
  );

  const allCandidates = useMemo<SmartPlannerCandidate[]>(() => {
    const builtIns: SmartPlannerCandidate[] = recipes.map((r) => ({
      id: r.id,
      title: r.title,
      categoryId: r.categoryId,
      timeMinutes: r.timeMinutes,
      difficulty: r.difficulty,
      ingredientNames: r.ingredients.map((ing) => ing.name),
      tools: r.tools,
    }));
    const customs: SmartPlannerCandidate[] = customRecipes.map((r) => ({
      id: r.id,
      title: r.title,
      categoryId: "custom",
      timeMinutes: r.timeMinutes,
      difficulty: r.tag,
      ingredientNames: r.ingredients.map((ing) => ing.name),
      tools: [],
    }));
    return [...builtIns, ...customs];
  }, [recipes, customRecipes]);

  const candidateMap = useMemo(() => new Map(allCandidates.map((c) => [c.id, c])), [allCandidates]);

  const smartOptions: SmartPlanOptions = useMemo(
    () => ({
      seriesId,
      cuisineFilter,
      dishesPerDay,
      maxTimeMinutes,
      avoidSpicy,
      minimizeWaste,
      includeCustom,
      seed,
      equipment,
      avoidances: equipment.avoidances,
      onlyDoableWithEquipment: onlyDoable,
    }),
    [
      seriesId,
      cuisineFilter,
      dishesPerDay,
      maxTimeMinutes,
      avoidSpicy,
      minimizeWaste,
      includeCustom,
      seed,
      equipment,
      onlyDoable,
    ],
  );

  const matchedPoolCount = useMemo(
    () => filterCandidatesForOptions(allCandidates, smartOptions).length,
    [allCandidates, smartOptions],
  );

  const sharedSummary = useMemo(
    () => computeSharedNutritionSummary(sharedSchedule, nutritionMap, candidateMap, equipment),
    [sharedSchedule, nutritionMap, candidateMap, equipment],
  );

  const activeSeriesMeta =
    plannerSeriesList.find((item) => item.id === seriesId) ?? plannerSeriesList[0];

  const allScheduledEntries = useMemo(
    () =>
      dayKeys.flatMap((day) =>
        mealSlots.flatMap((slot) =>
          sharedSchedule.days[day][slot].map((entry) => ({ day, slot, entry })),
        ),
      ),
    [sharedSchedule],
  );

  const uniqueRecipeCount = useMemo(
    () => new Set(allScheduledEntries.map((x) => x.entry.recipeId)).size,
    [allScheduledEntries],
  );

  const shareUrl = useMemo(() => {
    if (!syncOpen || typeof window === "undefined") return "";
    const token = encodeSharedScheduleShare(sharedSchedule, recipeIdList);
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?share=${token}`;
  }, [syncOpen, sharedSchedule, recipeIdList]);

  function getRecipeTitle(id: string): string {
    return builtInMap.get(id)?.title ?? customMap.get(id)?.title ?? id;
  }

  function runSharedGenerate(activeEquipment: KitchenEquipment) {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    const nextSchedule = generateSharedWeeklySchedule(allCandidates, sharedSchedule.members, {
      pattern: sharedPattern,
      includeBreakfast,
      dinnerSharedDishes,
      equipment: activeEquipment,
      onlyDoableWithEquipment: onlyDoable,
      minimizeWaste,
      seed: nextSeed,
    });
    setSharedSchedule(nextSchedule);
    setStatus(
      `已为 ${nextSchedule.members.map((m) => m.name).join("、")} 排好整周${includeBreakfast ? "早/午/晚" : "午/晚"}餐食（0 忌口冲突 · 跨天复用生鲜）。`,
    );
  }

  function runSmartGenerate(activeEquipment: KitchenEquipment) {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    const { plan, matchedPoolCount: poolSize } = generateSmartWeeklyPlan(allCandidates, {
      ...smartOptions,
      equipment: activeEquipment,
      avoidances: activeEquipment.avoidances,
      seed: nextSeed,
    });
    setWeeklyPlan(plan);
    setStatus(
      `已按「${activeSeriesMeta.title}」结合你的锅具与忌口智能排好一周菜单（候选池 ${poolSize} 道，每天 ${dishesPerDay} 道）。`,
    );
  }

  function runApplyTemplate(tpl: CuratedWeekTemplate, activeEquipment: KitchenEquipment) {
    if (!onlyDoable && (activeEquipment.avoidances?.length ?? 0) === 0) {
      setWeeklyPlan(tpl.plan);
      setStatus(`已套用「${tpl.title}」，你可以继续自由调整任意一天与成员归属。`);
      return;
    }
    const nextPlan: WeeklyPlan = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
    let swapped = 0;
    const used = new Set<string>();
    const doablePool = allCandidates.filter((c) => {
      const b = builtInMap.get(c.id);
      if (b && onlyDoable && !evaluateRecipeEquipment(b, activeEquipment).compatible) return false;
      if (getMatchedAvoidances(c, activeEquipment.avoidances).length > 0) return false;
      return true;
    });

    for (const day of dayKeys) {
      const dayList: string[] = [];
      for (const id of tpl.plan[day]) {
        const b = builtInMap.get(id);
        const cand = candidateMap.get(id);
        const okEquip = !b || !onlyDoable || evaluateRecipeEquipment(b, activeEquipment).compatible;
        const okAvoid = !cand || getMatchedAvoidances(cand, activeEquipment.avoidances).length === 0;
        if (okEquip && okAvoid) {
          dayList.push(id);
          used.add(id);
        } else {
          const replacement = doablePool.find((c) => !used.has(c.id) && !dayList.includes(c.id));
          if (replacement) {
            dayList.push(replacement.id);
            used.add(replacement.id);
            swapped++;
          }
        }
      }
      nextPlan[day] = dayList;
    }

    setWeeklyPlan(nextPlan);
    setStatus(
      swapped > 0
        ? `已套用「${tpl.title}」，并自动将其中 ${swapped} 道缺锅具或含忌口的菜替换为合适菜谱。`
        : `已套用「${tpl.title}」，全部菜谱符合你当前的锅具与忌口设置。`,
    );
  }

  /**
   * Accurate Multi-Member Shopping Export:
   * Scales every planned entry by its EXACT entry.servings / recipe.servings!
   */
  function runExportShopping(allowedIds?: string[]) {
    const allowedSet = allowedIds ? new Set(allowedIds) : null;
    let addedTotal = 0;
    let exportedEntries = 0;
    let totalServingsExported = 0;

    for (const { entry } of allScheduledEntries) {
      if (allowedSet && !allowedSet.has(entry.recipeId)) continue;
      const builtIn = builtInMap.get(entry.recipeId);
      if (builtIn) {
        const factor = entry.servings / Math.max(1, builtIn.servings);
        const added = addScaledIngredients(builtIn.id, builtIn.ingredients, factor, entry.entryId);
        if (added !== null) addedTotal += added;
        exportedEntries++;
        totalServingsExported += entry.servings;
        continue;
      }
      const custom = customMap.get(entry.recipeId);
      if (custom) {
        const factor = entry.servings / Math.max(1, custom.servings);
        const added = addScaledIngredients(custom.id, custom.ingredients, factor, entry.entryId);
        if (added !== null) addedTotal += added;
        exportedEntries++;
        totalServingsExported += entry.servings;
      }
    }

    setStatus(
      addedTotal > 0
        ? `已按每道菜实际独享/合吃份数（共 ${exportedEntries} 项、累计 ${totalServingsExported} 人份）精准汇总 ${addedTotal} 条食材到购物清单！`
        : "本周所有排餐的食材均已在购物清单中。",
    );
  }

  function handleRerollDay(day: DayKey) {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    const next = rerollSharedDay(day, sharedSchedule, allCandidates, {
      pattern: sharedPattern,
      includeBreakfast,
      dinnerSharedDishes,
      equipment,
      onlyDoableWithEquipment: onlyDoable,
      minimizeWaste,
      seed: nextSeed,
    });
    setSharedSchedule(next);
    setStatus(`已按各成员偏好与忌口为${plannerDayLabels[day].full}重新排好早/午/晚，营养数据已实时更新。`);
  }

  function handleApplyMergedShare() {
    if (!mergePreview) return;
    let finalSchedule = mergePreview.merged;
    for (const conflict of mergePreview.conflicts) {
      const choice = conflictChoices[conflict.id] ?? "keep-local";
      finalSchedule = applyConflictResolution(finalSchedule, conflict, choice);
    }
    setSharedSchedule(finalSchedule);
    setDismissedShare(true);
    setStatus(
      `已无冲突合并导入分享的周课表（共 ${finalSchedule.members.length} 位成员，独享菜自动保留互不覆盖）。`,
    );
  }

  const modalDishes = useMemo(() => {
    if (!pendingAction) return [];
    if (pendingAction.type === "export-shopping") {
      return [...new Set(allScheduledEntries.map((x) => x.entry.recipeId))]
        .map((id) => builtInMap.get(id))
        .filter((r): r is PlannerRecipe => Boolean(r))
        .map((r) => ({ id: r.id, title: r.title, tools: r.tools }));
    }
    if (pendingAction.type === "apply-template") {
      const ids = [...new Set(dayKeys.flatMap((d) => pendingAction.template.plan[d]))];
      return ids
        .map((id) => builtInMap.get(id))
        .filter((r): r is PlannerRecipe => Boolean(r))
        .map((r) => ({ id: r.id, title: r.title, tools: r.tools }));
    }
    return [];
  }, [pendingAction, allScheduledEntries, builtInMap]);

  return (
    <div className="planner-page detail-stack">
      {/* Incoming v3 Multi-Member Share with 3-Way Conflict-Free Merge */}
      {incomingSharedV3 && mergePreview && (
        <section className="panel share-import-banner multi-merge-banner" role="region" aria-label="收到分享的多人周课表">
          <div className="multi-merge-head">
            <div>
              <span className="eyebrow">CONFLICT-FREE 3-WAY MERGE · MULTI-MEMBER SHARE</span>
              <h3>
                收到分享的多人早/午/晚课表（{incomingSharedV3.members.map((m) => m.name).join("、")}）
              </h3>
              <p className="muted">
                {mergePreview.conflicts.length === 0
                  ? `智能检测：0 处冲突！点击「无冲突合并导入」将自动保留各自独享菜、合并不冲突餐次。`
                  : `智能检测：大部分独享/空餐已自动合入，仅检测到 ${mergePreview.conflicts.length} 处共同餐次分歧，请勾选处理方式：`}
              </p>
            </div>
            <div className="row-actions">
              <button
                type="button"
                className="button dark"
                disabled={!ready}
                onClick={handleApplyMergedShare}
              >
                <Icon name="check" size={15} />{" "}
                {mergePreview.conflicts.length === 0 ? "无冲突合并导入" : "按所选方案合并导入"}
              </button>
              <button
                type="button"
                className="button outline"
                disabled={!ready}
                onClick={() => {
                  setSharedSchedule(incomingSharedV3);
                  setDismissedShare(true);
                  setStatus("已直接采用对方完整课表。");
                }}
              >
                直接完整覆盖
              </button>
              <button type="button" className="button outline" onClick={() => setDismissedShare(true)}>
                暂不导入
              </button>
            </div>
          </div>

          {mergePreview.conflicts.length > 0 && (
            <ul className="merge-conflict-list">
              {mergePreview.conflicts.map((c) => {
                const choice = conflictChoices[c.id] ?? "keep-local";
                const localNames = c.localEntries.map((e) => getRecipeTitle(e.recipeId)).join(" + ");
                const incNames = c.incomingEntries.map((e) => getRecipeTitle(e.recipeId)).join(" + ");
                return (
                  <li key={c.id} className="merge-conflict-item">
                    <div className="merge-conflict-info">
                      <strong>
                        {plannerDayLabels[c.day].short} · {mealSlotMeta[c.slot].label}（{c.eaters.join("+")}）
                      </strong>
                      <span>
                        你的：<em>{localNames}</em> vs 对方：<em>{incNames}</em>
                      </span>
                    </div>
                    <div className="pill-options">
                      <button
                        type="button"
                        className={choice === "keep-local" ? "active" : ""}
                        onClick={() => setConflictChoices((p) => ({ ...p, [c.id]: "keep-local" }))}
                      >
                        保留我的
                      </button>
                      <button
                        type="button"
                        className={choice === "use-incoming" ? "active" : ""}
                        onClick={() => setConflictChoices((p) => ({ ...p, [c.id]: "use-incoming" }))}
                      >
                        采用对方
                      </button>
                      <button
                        type="button"
                        className={choice === "combine-both" ? "active" : ""}
                        onClick={() => setConflictChoices((p) => ({ ...p, [c.id]: "combine-both" }))}
                      >
                        两道都合吃
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* Backward-Compatible v1/v2 Incoming Share Banner */}
      {incomingLegacy && (
        <section className="panel share-import-banner" role="region" aria-label="收到分享的一周菜单">
          <div>
            <span className="eyebrow">INCOMING SHARED MENU</span>
            <h3>
              收到跨设备分享的一周菜单（共{" "}
              {dayKeys.reduce((sum, d) => sum + incomingLegacy.plan[d].length, 0)} 道菜 ·{" "}
              {incomingLegacy.servings} 人份）
            </h3>
            <p className="muted">点击导入后会写入当前课表并同步用餐人数设置。</p>
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="button dark"
              disabled={!ready}
              onClick={() => {
                setWeeklyPlan(incomingLegacy.plan);
                setServingsScale(incomingLegacy.servings);
                setDismissedShare(true);
                setStatus("已 1 秒导入分享的一周菜单！");
              }}
            >
              <Icon name="check" size={15} /> 立即导入本周菜单
            </button>
            <button type="button" className="button outline" onClick={() => setDismissedShare(true)}>
              暂不导入
            </button>
          </div>
        </section>
      )}

      <KitchenEquipmentBar
        title="第一步：共享厨房锅具与工具确认（所有成员共用同一套灶台锅具）"
        compatibleCount={compatibleBuiltInCount}
        totalCount={recipes.length}
        strictOnly={onlyDoable}
        onToggleStrict={setOnlyDoable}
      />

      {/* Multi-Member Bar (成员 A / B / C / D... + 早午晚合吃节奏) */}
      <MemberBar
        members={sharedSchedule.members}
        pattern={sharedPattern}
        includeBreakfast={includeBreakfast}
        dinnerSharedDishes={dinnerSharedDishes}
        ready={ready}
        onChangeMembers={(nextMembers: MealMember[]) => {
          setSharedSchedule({ ...sharedSchedule, members: nextMembers });
        }}
        onRemoveMember={(memberId) => {
          const next = removeMemberFromSchedule(sharedSchedule, memberId);
          setSharedSchedule(next);
          setStatus(`已移除成员并自动更新所有菜品的份数与营养统计。`);
        }}
        onChangePattern={setSharedPattern}
        onToggleBreakfast={setIncludeBreakfast}
        onChangeDinnerDishes={setDinnerSharedDishes}
        onGenerateShared={() => {
          if (!equipment.configured) setPendingAction({ type: "shared-generate" });
          else runSharedGenerate(equipment);
        }}
      />

      {/* Collapsible Classic Series / Curated Template Drawer */}
      <div className="classic-gen-toggle-row">
        <button
          type="button"
          className="subtle-button"
          onClick={() => setShowClassicGenerator((v) => !v)}
        >
          <Icon name="sparkles" size={14} />
          {showClassicGenerator ? "收起 6 套精选主题模板与单系筛选" : "展开 6 套精选主题模板 / 单系快选（减脂周、少油周、日西周…）"}
        </button>
      </div>

      {showClassicGenerator && (
        <SmartGeneratorPanel
          seriesId={seriesId}
          onSelectSeries={(id) => {
            setSeriesId(id);
            if (id === "chinese-home") setCuisineFilter("chinese");
            else if (id === "western-daily") setCuisineFilter("western");
            else if (id === "japanese-comfort") setCuisineFilter("japanese");
            else setCuisineFilter("all");
          }}
          cuisineFilter={cuisineFilter}
          onSelectCuisine={setCuisineFilter}
          dishesPerDay={dishesPerDay}
          onSelectDishesPerDay={setDishesPerDay}
          maxTimeMinutes={maxTimeMinutes}
          onSelectMaxTime={setMaxTimeMinutes}
          avoidSpicy={avoidSpicy}
          onToggleAvoidSpicy={setAvoidSpicy}
          minimizeWaste={minimizeWaste}
          onToggleMinimizeWaste={setMinimizeWaste}
          includeCustom={includeCustom}
          onToggleIncludeCustom={setIncludeCustom}
          customRecipeCount={customRecipes.length}
          matchedPoolCount={matchedPoolCount}
          showTemplates={showTemplates}
          onToggleTemplates={() => setShowTemplates((v) => !v)}
          ready={ready}
          onSmartGenerate={() => {
            if (!equipment.configured) setPendingAction({ type: "smart-generate" });
            else runSmartGenerate(equipment);
          }}
          onApplyTemplate={(tpl) => {
            if (!equipment.configured) setPendingAction({ type: "apply-template", template: tpl });
            else runApplyTemplate(tpl, equipment);
          }}
        />
      )}

      <section className="panel planner-toolbar">
        <div className="planner-toolbar-top">
          <div className="planner-summary">
            <span className="eyebrow">SHARED 7-DAY SCHEDULE · ACCURATE SERVINGS EXPORT</span>
            <h2>
              本周已排 <strong>{allScheduledEntries.length}</strong> 项餐食
              {uniqueRecipeCount > 0 && (
                <small>
                  （{uniqueRecipeCount} 道不重样菜谱 · 累计 {sharedSummary.totalServings} 人份采购）
                </small>
              )}
            </h2>
            <p className="muted">
              买菜清单会严格按每道菜的「独享 1 份 / 合吃 N 份」分别缩放后自动合并，绝不多买浪费！
            </p>
          </div>

          <div className="row-actions">
            <button
              type="button"
              className="button dark"
              disabled={!ready || allScheduledEntries.length === 0}
              onClick={() => {
                const plannedBuiltIns = [...new Set(allScheduledEntries.map((x) => x.entry.recipeId))]
                  .map((id) => builtInMap.get(id))
                  .filter((r): r is PlannerRecipe => Boolean(r));
                const hasIncompatible = plannedBuiltIns.some(
                  (r) => !evaluateRecipeEquipment(r, equipment).compatible,
                );
                if (!equipment.configured || hasIncompatible) setPendingAction({ type: "export-shopping" });
                else runExportShopping();
              }}
            >
              <Icon name="bag" size={16} /> 按实际份数汇总买菜清单
            </button>
            {allScheduledEntries.length > 0 && (
              <button
                type="button"
                className="button outline"
                disabled={!ready}
                onClick={() => setSyncOpen(true)}
              >
                <Icon name="share" size={15} /> 扫码 / 链接发给成员同步
              </button>
            )}
            {allScheduledEntries.length > 0 && (
              <button
                type="button"
                className="button outline"
                disabled={!ready}
                onClick={() => {
                  clearWeeklyPlan();
                  setStatus("已清空本周早/午/晚排餐（成员与个人忌口设置已保留）。");
                }}
              >
                清空重排
              </button>
            )}
          </div>
        </div>

        <div className="planner-view-switch-bar">
          <div className="pill-options" role="tablist" aria-label="一周菜单展示方式">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "timetable"}
              className={viewMode === "timetable" ? "active" : ""}
              onClick={() => setViewMode("timetable")}
            >
              <Icon name="calendar" size={14} /> 早/午/晚多人课表（推荐）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              className={viewMode === "cards" ? "active" : ""}
              onClick={() => setViewMode("cards")}
            >
              <Icon name="dashboard" size={14} /> 每日卡片视图
            </button>
          </div>
          <small className="muted">
            {viewMode === "timetable"
              ? "横排周一到周日、纵排早/午/晚，支持任意 1–6 人独享或合吃、同餐同菜自动合并防重复。"
              : "手机竖屏逐天浏览与统筹当日多菜。"}
          </small>
        </div>

        {status && (
          <p className="inline-status" role="status">
            {status}{" "}
            <Link href="/shopping" className="text-link">
              去购物清单查看精准合并结果 <Icon name="arrow" size={14} />
            </Link>
          </p>
        )}
      </section>

      {viewMode === "timetable" ? (
        <MealTimetable
          schedule={sharedSchedule}
          builtInMap={builtInMap}
          customMap={customMap}
          candidateMap={candidateMap}
          nutritionMap={nutritionMap}
          equipment={equipment}
          ready={ready}
          onRerollDay={handleRerollDay}
          onOpenSlotPicker={(day, slot, defaultEaters) =>
            setPickerCtx({ day, slot, defaultEaters })
          }
          onStartReplaceEntry={(day, slot, entry, title) =>
            setPickerCtx({
              day,
              slot,
              defaultEaters: entry.eaters,
              replacingEntry: { entry, title },
            })
          }
          onToggleEntryEater={(day, slot, entryId, memberId) => {
            setSharedSchedule(toggleEntryEater(sharedSchedule, day, slot, entryId, memberId));
          }}
          onSetEntryAllEaters={(day, slot, entryId) => {
            setSharedSchedule(
              setEntryEaters(
                sharedSchedule,
                day,
                slot,
                entryId,
                sharedSchedule.members.map((m) => m.id),
              ),
            );
          }}
          onAdjustEntryServings={(day, slot, entryId, nextServings) => {
            setSharedSchedule(adjustEntryServings(sharedSchedule, day, slot, entryId, nextServings));
          }}
          onRemoveEntry={(day, slot, entryId) => {
            setSharedSchedule(removeScheduleEntry(sharedSchedule, day, slot, entryId));
            setStatus(`已移除该项排餐，各成员营养与总份数已实时更新。`);
          }}
          onRemoveConflictingEaters={(day, slot, entry, conflictIds) => {
            const safeEaters = entry.eaters.filter((id) => !conflictIds.includes(id));
            setSharedSchedule(setEntryEaters(sharedSchedule, day, slot, entry.entryId, safeEaters));
            setStatus(`已自动移出忌口冲突成员，保留其余成员继续享用该菜！`);
          }}
        />
      ) : (
        <WeekBoard
          weeklyPlan={weeklyPlan}
          builtInMap={builtInMap}
          customMap={customMap}
          candidateMap={candidateMap}
          nutritionMap={nutritionMap}
          equipment={equipment}
          ready={ready}
          onRerollDay={handleRerollDay}
          onOpenPicker={(day) =>
            setPickerCtx({
              day,
              slot: "dinner",
              defaultEaters: sharedSchedule.members.map((m) => m.id),
            })
          }
          onRemoveDish={removeRecipeFromDay}
        />
      )}

      {pickerCtx && (
        <ManualPickerModal
          day={pickerCtx.day}
          slot={pickerCtx.slot}
          members={sharedSchedule.members}
          defaultEaters={pickerCtx.defaultEaters}
          selectedIds={sharedSchedule.days[pickerCtx.day][pickerCtx.slot].map((e) => e.recipeId)}
          allCandidates={allCandidates}
          builtInMap={builtInMap}
          nutritionMap={nutritionMap}
          equipment={equipment}
          onlyDoable={onlyDoable}
          replacingDish={
            pickerCtx.replacingEntry
              ? {
                  id: pickerCtx.replacingEntry.entry.recipeId,
                  title: pickerCtx.replacingEntry.title,
                  eaters: pickerCtx.replacingEntry.entry.eaters,
                }
              : null
          }
          onPickDish={(recipeId, title, eaters) => {
            const next = addOrMergeScheduleEntry(
              sharedSchedule,
              pickerCtx.day,
              pickerCtx.slot,
              recipeId,
              eaters,
            );
            setSharedSchedule(next);
            const names = sharedSchedule.members
              .filter((m) => eaters.includes(m.id))
              .map((m) => m.name)
              .join("+");
            setStatus(
              `已将「${title}」（${names}）安排到${plannerDayLabels[pickerCtx.day].short}${mealSlotMeta[pickerCtx.slot].label}（同餐同菜已自动合并）。`,
            );
            setPickerCtx(null);
          }}
          onReplaceDish={(_oldId, newId, newTitle) => {
            if (!pickerCtx.replacingEntry) return;
            const next = replaceScheduleEntry(
              sharedSchedule,
              pickerCtx.day,
              pickerCtx.slot,
              pickerCtx.replacingEntry.entry.entryId,
              newId,
            );
            setSharedSchedule(next);
            setStatus(
              `已将${plannerDayLabels[pickerCtx.day].short}${mealSlotMeta[pickerCtx.slot].label}的菜品替换为「${newTitle}」，各成员营养汇总已实时更新。`,
            );
            setPickerCtx(null);
          }}
          onClose={() => setPickerCtx(null)}
        />
      )}

      <EquipmentConfirmModal
        open={pendingAction !== null}
        actionTitle={
          pendingAction?.type === "export-shopping"
            ? "汇总购物清单前，先核对共享厨房的锅具与工具"
            : "生成一周做菜清单前，先确认共享厨房的锅具与工具"
        }
        dishes={modalDishes}
        onClose={() => setPendingAction(null)}
        onConfirm={(compatibleIds, nextEquipment) => {
          const action = pendingAction;
          setPendingAction(null);
          if (!action) return;
          if (action.type === "shared-generate") runSharedGenerate(nextEquipment);
          else if (action.type === "smart-generate") runSmartGenerate(nextEquipment);
          else if (action.type === "apply-template") runApplyTemplate(action.template, nextEquipment);
          else if (action.type === "export-shopping") runExportShopping(compatibleIds);
        }}
      />

      <SyncShareModal
        open={syncOpen}
        title="扫码或发链接 · 多人无冲突同步本周课表"
        subtitle="把链接或二维码发给其他成员：对方导入时，各自的独享菜自动保留不互冲，只有共同合吃菜出现分歧时才会弹窗确认。"
        shareUrl={shareUrl}
        onClose={() => setSyncOpen(false)}
      />
    </div>
  );
}

export function WeeklyPlanner({ recipes }: { recipes: readonly PlannerRecipe[] }) {
  return (
    <Suspense fallback={<div className="panel muted">正在加载一周多人菜单工作台…</div>}>
      <WeeklyPlannerInner recipes={recipes} />
    </Suspense>
  );
}
