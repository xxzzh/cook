"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { EquipmentConfirmModal, KitchenEquipmentBar } from "@/components/kitchen-equipment";
import { ManualPickerModal } from "@/components/planner/manual-picker-modal";
import { MealTimetable } from "@/components/planner/meal-timetable";
import { SmartGeneratorPanel } from "@/components/planner/smart-generator-panel";
import { plannerDayLabels, WeekBoard } from "@/components/planner/week-board";
import { SyncShareModal } from "@/components/sync-share-modal";
import { evaluateRecipeEquipment, getMatchedAvoidances } from "@/lib/equipment";
import {
  analyzeWeeklyPlanMetrics,
  filterCandidatesForOptions,
  generateSmartWeeklyPlan,
  plannerSeriesList,
  rerollSingleDayPlan,
  type CuratedWeekTemplate,
  type PlannerSeriesId,
  type SmartPlanOptions,
  type SmartPlannerCandidate,
} from "@/lib/meal-planner-engine";
import { estimateRecipeNutrition, type NutritionEstimate } from "@/lib/nutrition";
import { decodeWeeklyPlanShare, encodeWeeklyPlanShare } from "@/lib/share-sync";
import { dayKeys, useKitchen } from "@/lib/storage";
import type { DayKey, Ingredient, KitchenEquipment, RecipeCategoryId, WeeklyPlan } from "@/lib/types";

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
  | { type: "apply-template"; template: CuratedWeekTemplate }
  | { type: "export-shopping" }
  | null;

function WeeklyPlannerInner({ recipes }: { recipes: readonly PlannerRecipe[] }) {
  const searchParams = useSearchParams();
  const shareToken = searchParams.get("share") ?? "";

  const {
    state: { weeklyPlan, customRecipes, equipment },
    ready,
    addRecipeToDay,
    removeRecipeFromDay,
    setWeeklyPlan,
    setServingsScale,
    clearWeeklyPlan,
    addIngredients,
  } = useKitchen();

  const [seriesId, setSeriesId] = useState<PlannerSeriesId>("fat-loss");
  const [cuisineFilter, setCuisineFilter] = useState<"all" | RecipeCategoryId>("all");
  const [dishesPerDay, setDishesPerDay] = useState<1 | 2 | 3>(2);
  const [maxTimeMinutes, setMaxTimeMinutes] = useState<0 | 15 | 20 | 30>(0);
  const [avoidSpicy, setAvoidSpicy] = useState(false);
  const [minimizeWaste, setMinimizeWaste] = useState(true);
  const [includeCustom, setIncludeCustom] = useState(true);
  const [onlyDoable, setOnlyDoable] = useState(true);
  const [seed, setSeed] = useState(1);
  const [showTemplates, setShowTemplates] = useState(true);

  const [pickingDay, setPickingDay] = useState<DayKey | null>(null);
  const [replacingDish, setReplacingDish] = useState<{ day: DayKey; id: string; title: string } | null>(null);
  const [viewMode, setViewMode] = useState<"timetable" | "cards">("timetable");
  const [status, setStatus] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [syncOpen, setSyncOpen] = useState(false);
  const [dismissedShare, setDismissedShare] = useState(false);

  const recipeIdList = useMemo(() => recipes.map((r) => r.id), [recipes]);

  const incomingShare = useMemo(
    () => (shareToken && !dismissedShare ? decodeWeeklyPlanShare(shareToken, recipeIdList) : null),
    [shareToken, dismissedShare, recipeIdList],
  );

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

  const planMetrics = useMemo(
    () => analyzeWeeklyPlanMetrics(weeklyPlan, candidateMap, nutritionMap),
    [weeklyPlan, candidateMap, nutritionMap],
  );

  const activeSeriesMeta =
    plannerSeriesList.find((item) => item.id === seriesId) ?? plannerSeriesList[0];

  const allPlannedIds = useMemo(() => dayKeys.flatMap((day) => weeklyPlan[day]), [weeklyPlan]);
  const uniqueRecipeCount = new Set(allPlannedIds).size;

  const shareUrl = useMemo(() => {
    if (!syncOpen || typeof window === "undefined") return "";
    const token = encodeWeeklyPlanShare(weeklyPlan, equipment.servingsScale || 2, recipeIdList);
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?share=${token}`;
  }, [syncOpen, weeklyPlan, equipment.servingsScale, recipeIdList]);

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
      `已按「${activeSeriesMeta.title}」结合你的锅具与忌口智能排好一周菜单（候选池 ${poolSize} 道，每天 ${dishesPerDay} 道${minimizeWaste ? " · 已优先跨天复用生鲜食材" : ""}）。`,
    );
  }

  function runApplyTemplate(tpl: CuratedWeekTemplate, activeEquipment: KitchenEquipment) {
    if (!onlyDoable && (activeEquipment.avoidances?.length ?? 0) === 0) {
      setWeeklyPlan(tpl.plan);
      setStatus(`已套用「${tpl.title}」，你可以继续自由调整任意一天。`);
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

  function runExportShopping(allowedIds?: string[]) {
    const allowedSet = allowedIds ? new Set(allowedIds) : null;
    let addedTotal = 0;
    let exportedDishCount = 0;
    for (const id of allPlannedIds) {
      if (allowedSet && !allowedSet.has(id)) continue;
      const builtIn = builtInMap.get(id);
      if (builtIn) {
        const added = addIngredients(builtIn.id, builtIn.ingredients);
        if (added !== null) addedTotal += added;
        exportedDishCount++;
        continue;
      }
      const custom = customMap.get(id);
      if (custom) {
        const added = addIngredients(custom.id, custom.ingredients);
        if (added !== null) addedTotal += added;
        exportedDishCount++;
      }
    }
    setStatus(
      addedTotal > 0
        ? `已把 ${exportedDishCount} 道菜共 ${addedTotal} 项食材导入购物清单（支持按人数缩放与超市分区自动合并）。`
        : "选中菜谱的食材均已在购物清单中。",
    );
  }

  function handleRerollDay(day: DayKey) {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    const nextIds = rerollSingleDayPlan(day, weeklyPlan, allCandidates, {
      ...smartOptions,
      seed: nextSeed,
    });
    setWeeklyPlan({ ...weeklyPlan, [day]: nextIds });
    setStatus(`已按当前偏好、锅具与忌口为${plannerDayLabels[day].full}换了一组菜，营养数据已同步重算。`);
  }

  function handleReplaceDish(day: DayKey, oldId: string, newId: string, newTitle: string) {
    const dayList = weeklyPlan[day];
    const replaced = dayList.map((id) => (id === oldId ? newId : id));
    // Deduplicate while keeping slot order
    const deduped = Array.from(new Set(replaced));
    setWeeklyPlan({ ...weeklyPlan, [day]: deduped });
    setReplacingDish(null);
    setPickingDay(null);
    setStatus(`已将${plannerDayLabels[day].short}的菜品替换为「${newTitle}」，热量与营养汇总已实时更新。`);
  }

  const modalDishes = useMemo(() => {
    if (!pendingAction) return [];
    if (pendingAction.type === "export-shopping") {
      return [...new Set(allPlannedIds)]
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
  }, [pendingAction, allPlannedIds, builtInMap]);

  return (
    <div className="planner-page detail-stack">
      {/* Incoming Cross-Device Share Import Banner */}
      {incomingShare && (
        <section className="panel share-import-banner" role="region" aria-label="收到分享的一周菜单">
          <div>
            <span className="eyebrow">INCOMING SHARED MENU</span>
            <h3>
              收到跨设备分享的一周菜单（共{" "}
              {dayKeys.reduce((sum, d) => sum + incomingShare.plan[d].length, 0)} 道菜 ·{" "}
              {incomingShare.servings} 人份）
            </h3>
            <p className="muted">点击导入后会覆盖当前浏览器的一周菜单，并同步用餐人数设置。</p>
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="button dark"
              disabled={!ready}
              onClick={() => {
                setWeeklyPlan(incomingShare.plan);
                setServingsScale(incomingShare.servings);
                setDismissedShare(true);
                setStatus("已 1 秒导入分享的一周菜单！现在可以直接导出超市买菜清单。");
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
        title="第一步：先确认你的锅具、工具与长期忌口（全站实时过滤）"
        compatibleCount={compatibleBuiltInCount}
        totalCount={recipes.length}
        strictOnly={onlyDoable}
        onToggleStrict={setOnlyDoable}
      />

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

      <section className="panel planner-toolbar">
        <div className="planner-toolbar-top">
          <div className="planner-summary">
            <span className="eyebrow">YOUR 7-DAY MENU · MANUAL + SMART + SYNC</span>
            <h2>
              本周已排 <strong>{allPlannedIds.length}</strong> 道菜
              {uniqueRecipeCount > 0 && <small>（{uniqueRecipeCount} 个不重样菜谱）</small>}
            </h2>
            <p className="muted">
              排好 2 道以上的任意一天都能点击卡片底部「统筹同时做这天」，一键开启多菜并行时间轴。
            </p>
          </div>

          <div className="row-actions">
            <button
              type="button"
              className="button dark"
              disabled={!ready || allPlannedIds.length === 0}
              onClick={() => {
                const plannedBuiltIns = [...new Set(allPlannedIds)]
                  .map((id) => builtInMap.get(id))
                  .filter((r): r is PlannerRecipe => Boolean(r));
                const hasIncompatible = plannedBuiltIns.some(
                  (r) => !evaluateRecipeEquipment(r, equipment).compatible,
                );
                if (!equipment.configured || hasIncompatible) setPendingAction({ type: "export-shopping" });
                else runExportShopping();
              }}
            >
              <Icon name="bag" size={16} /> 一键汇总本周食材
            </button>
            {allPlannedIds.length > 0 && (
              <button
                type="button"
                className="button outline"
                disabled={!ready}
                onClick={() => setSyncOpen(true)}
              >
                <Icon name="share" size={15} /> 扫码 / 链接同步到手机
              </button>
            )}
            {allPlannedIds.length > 0 && (
              <button
                type="button"
                className="button outline"
                disabled={!ready}
                onClick={() => {
                  clearWeeklyPlan();
                  setStatus("已清空本周菜单，你可以自己逐天选菜，或点上方智能排一周。");
                }}
              >
                清空重排
              </button>
            )}
          </div>
        </div>

        {/* Weekly Nutrition & Zero-Waste Reuse Dashboard */}
        {planMetrics.plannedDishCount > 0 && (
          <div className="weekly-metrics-strip" aria-label="本周营养与食材复用统计">
            <div className="weekly-metric-box">
              <strong>
                {planMetrics.totalKcal.toLocaleString()}
                <small> kcal</small>
              </strong>
              <span>整周单人总热量（日均 ~{planMetrics.avgDailyKcal}）</span>
            </div>
            <div className="weekly-metric-box">
              <strong>
                {planMetrics.totalProteinG}
                <small> g</small>
              </strong>
              <span>
                整周总蛋白（碳 {planMetrics.totalCarbsG}g · 脂 {planMetrics.totalFatG}g）
              </span>
            </div>
            <div className="weekly-metric-box">
              <strong>
                {planMetrics.uniqueFreshCount}
                <small> 种</small>
              </strong>
              <span>本周生鲜主料数</span>
            </div>
            <div className="weekly-metric-box">
              <strong>
                {planMetrics.reuseRatePercent}
                <small>%</small>
              </strong>
              <span>
                跨天复用率
                {planMetrics.reusedIngredients.length > 0
                  ? `（${planMetrics.reusedIngredients.slice(0, 4).join("、")}）`
                  : ""}
              </span>
            </div>
          </div>
        )}

        <div className="planner-view-switch-bar">
          <div className="pill-options" role="tablist" aria-label="一周菜单展示方式">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "timetable"}
              className={viewMode === "timetable" ? "active" : ""}
              onClick={() => setViewMode("timetable")}
            >
              <Icon name="calendar" size={14} /> 营养课表视图（推荐）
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
              ? "横排周一到周日，每格含热量/蛋白/碳水/脂肪，点「替换/移除/+ 添菜」数据实时跳变。"
              : "适合手机竖屏逐天浏览与统筹当日多菜。"}
          </small>
        </div>

        {status && (
          <p className="inline-status" role="status">
            {status}{" "}
            <Link href="/shopping" className="text-link">
              去购物清单查看合并结果 <Icon name="arrow" size={14} />
            </Link>
          </p>
        )}
      </section>

      {viewMode === "timetable" ? (
        <MealTimetable
          weeklyPlan={weeklyPlan}
          builtInMap={builtInMap}
          customMap={customMap}
          nutritionMap={nutritionMap}
          equipment={equipment}
          ready={ready}
          onRerollDay={handleRerollDay}
          onOpenPicker={(day) => {
            setReplacingDish(null);
            setPickingDay(day);
          }}
          onStartReplace={(day, oldId, oldTitle) => {
            setReplacingDish({ day, id: oldId, title: oldTitle });
            setPickingDay(day);
          }}
          onRemoveDish={removeRecipeFromDay}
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
          onOpenPicker={(day) => {
            setReplacingDish(null);
            setPickingDay(day);
          }}
          onRemoveDish={removeRecipeFromDay}
        />
      )}

      {pickingDay && (
        <ManualPickerModal
          day={pickingDay}
          selectedIds={weeklyPlan[pickingDay]}
          allCandidates={allCandidates}
          builtInMap={builtInMap}
          nutritionMap={nutritionMap}
          equipment={equipment}
          onlyDoable={onlyDoable}
          replacingDish={
            replacingDish && replacingDish.day === pickingDay
              ? { id: replacingDish.id, title: replacingDish.title }
              : null
          }
          onToggleDish={(id, title, alreadyAdded) => {
            if (alreadyAdded) {
              removeRecipeFromDay(pickingDay, id);
              setStatus(`已从${plannerDayLabels[pickingDay].short}移除「${title}」，营养汇总已重算。`);
            } else {
              addRecipeToDay(pickingDay, id);
              setStatus(`已将「${title}」加入${plannerDayLabels[pickingDay].short}，营养汇总已重算。`);
            }
          }}
          onReplaceDish={(oldId, newId, newTitle) =>
            handleReplaceDish(pickingDay, oldId, newId, newTitle)
          }
          onClose={() => {
            setPickingDay(null);
            setReplacingDish(null);
          }}
        />
      )}

      <EquipmentConfirmModal
        open={pendingAction !== null}
        actionTitle={
          pendingAction?.type === "export-shopping"
            ? "加入购物清单前，先核对你的锅具与工具"
            : "生成一周做菜清单前，先确认你的锅具与工具"
        }
        dishes={modalDishes}
        onClose={() => setPendingAction(null)}
        onConfirm={(compatibleIds, nextEquipment) => {
          const action = pendingAction;
          setPendingAction(null);
          if (!action) return;
          if (action.type === "smart-generate") runSmartGenerate(nextEquipment);
          else if (action.type === "apply-template") runApplyTemplate(action.template, nextEquipment);
          else if (action.type === "export-shopping") runExportShopping(compatibleIds);
        }}
      />

      <SyncShareModal
        open={syncOpen}
        title="扫码或发链接 · 1 秒同步本周菜单"
        subtitle="在电脑排好一周菜单后，用手机扫码就能直接带去菜市场买菜和开火，无需登录账号。"
        shareUrl={shareUrl}
        onClose={() => setSyncOpen(false)}
      />
    </div>
  );
}

export function WeeklyPlanner({ recipes }: { recipes: readonly PlannerRecipe[] }) {
  return (
    <Suspense fallback={<div className="panel muted">正在加载一周菜单工作台…</div>}>
      <WeeklyPlannerInner recipes={recipes} />
    </Suspense>
  );
}
