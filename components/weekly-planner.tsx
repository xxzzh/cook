"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { EquipmentConfirmModal, KitchenEquipmentBar } from "@/components/kitchen-equipment";
import { ManualPickerModal } from "@/components/planner/manual-picker-modal";
import { SmartGeneratorPanel } from "@/components/planner/smart-generator-panel";
import { plannerDayLabels, WeekBoard } from "@/components/planner/week-board";
import { evaluateRecipeEquipment } from "@/lib/equipment";
import {
  filterCandidatesForOptions,
  generateSmartWeeklyPlan,
  plannerSeriesList,
  rerollSingleDayPlan,
  type CuratedWeekTemplate,
  type PlannerSeriesId,
  type SmartPlanOptions,
  type SmartPlannerCandidate,
} from "@/lib/meal-planner-engine";
import { estimateRecipeNutrition } from "@/lib/nutrition";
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

export function WeeklyPlanner({ recipes }: { recipes: readonly PlannerRecipe[] }) {
  const {
    state: { weeklyPlan, customRecipes, equipment },
    ready,
    addRecipeToDay,
    removeRecipeFromDay,
    setWeeklyPlan,
    clearWeeklyPlan,
    addIngredients,
  } = useKitchen();

  const [seriesId, setSeriesId] = useState<PlannerSeriesId>("fat-loss");
  const [cuisineFilter, setCuisineFilter] = useState<"all" | RecipeCategoryId>("all");
  const [dishesPerDay, setDishesPerDay] = useState<1 | 2 | 3>(2);
  const [maxTimeMinutes, setMaxTimeMinutes] = useState<0 | 15 | 20 | 30>(0);
  const [avoidSpicy, setAvoidSpicy] = useState(false);
  const [includeCustom, setIncludeCustom] = useState(true);
  const [onlyDoable, setOnlyDoable] = useState(true);
  const [seed, setSeed] = useState(1);
  const [showTemplates, setShowTemplates] = useState(true);

  const [pickingDay, setPickingDay] = useState<DayKey | null>(null);
  const [status, setStatus] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const builtInMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const customMap = useMemo(() => new Map(customRecipes.map((r) => [r.id, r])), [customRecipes]);

  const nutritionMap = useMemo(() => {
    const map = new Map<string, { perServingKcal: number; perServingProteinG: number }>();
    for (const r of recipes) map.set(r.id, estimateRecipeNutrition(r.ingredients, r.servings));
    for (const c of customRecipes) map.set(c.id, estimateRecipeNutrition(c.ingredients, c.servings));
    return map;
  }, [recipes, customRecipes]);

  const compatibleBuiltInCount = useMemo(
    () => recipes.filter((r) => evaluateRecipeEquipment(r, equipment).compatible).length,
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
      includeCustom,
      seed,
      equipment,
      onlyDoableWithEquipment: onlyDoable,
    }),
    [seriesId, cuisineFilter, dishesPerDay, maxTimeMinutes, avoidSpicy, includeCustom, seed, equipment, onlyDoable],
  );

  const matchedPoolCount = useMemo(
    () => filterCandidatesForOptions(allCandidates, smartOptions).length,
    [allCandidates, smartOptions],
  );

  const activeSeriesMeta =
    plannerSeriesList.find((item) => item.id === seriesId) ?? plannerSeriesList[0];

  const allPlannedIds = useMemo(() => dayKeys.flatMap((day) => weeklyPlan[day]), [weeklyPlan]);
  const uniqueRecipeCount = new Set(allPlannedIds).size;

  function runSmartGenerate(activeEquipment: KitchenEquipment) {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    const { plan, matchedPoolCount: poolSize } = generateSmartWeeklyPlan(allCandidates, {
      ...smartOptions,
      equipment: activeEquipment,
      seed: nextSeed,
    });
    setWeeklyPlan(plan);
    setStatus(
      `已按「${activeSeriesMeta.title}」结合你的锅具智能排好一周菜单（候选池 ${poolSize} 道，每天 ${dishesPerDay} 道，全部当前做得出来）。`,
    );
  }

  function runApplyTemplate(tpl: CuratedWeekTemplate, activeEquipment: KitchenEquipment) {
    if (!onlyDoable) {
      setWeeklyPlan(tpl.plan);
      setStatus(`已套用「${tpl.title}」，你可以继续自由调整任意一天。`);
      return;
    }
    const nextPlan: WeeklyPlan = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
    let swapped = 0;
    const used = new Set<string>();
    const doablePool = allCandidates.filter((c) => {
      const b = builtInMap.get(c.id);
      return !b || evaluateRecipeEquipment(b, activeEquipment).compatible;
    });

    for (const day of dayKeys) {
      const dayList: string[] = [];
      for (const id of tpl.plan[day]) {
        const b = builtInMap.get(id);
        if (!b || evaluateRecipeEquipment(b, activeEquipment).compatible) {
          dayList.push(id);
          used.add(id);
        } else {
          const replacement = doablePool.find((cand) => !used.has(cand.id) && !dayList.includes(cand.id));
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
        ? `已套用「${tpl.title}」，并自动将其中 ${swapped} 道缺锅具的菜替换为当前可做的菜谱。`
        : `已套用「${tpl.title}」，全部菜谱用你的当前锅具都能做出来。`,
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
    setStatus(`已按当前偏好和锅具为${plannerDayLabels[day].full}换了一组做得出来的菜。`);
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
      <KitchenEquipmentBar
        title="第一步：先确认你的锅具与工具（大锅 / 铁锅 / 平底锅 / 蒸锅）"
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
            <span className="eyebrow">YOUR 7-DAY MENU · MANUAL + SMART</span>
            <h2>
              本周已排 <strong>{allPlannedIds.length}</strong> 道菜
              {uniqueRecipeCount > 0 && <small>（{uniqueRecipeCount} 个不重样菜谱）</small>}
            </h2>
            <p className="muted">
              每天都附有单人热量与蛋白质参考。排好后一键汇总到购物清单（加入前会再次核对你的锅具）。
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
              <Icon name="bag" size={16} /> 一键汇总本周食材到清单
            </button>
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

        {status && (
          <p className="inline-status" role="status">
            {status}{" "}
            <Link href="/shopping" className="text-link">
              去购物清单查看合并结果 <Icon name="arrow" size={14} />
            </Link>
          </p>
        )}
      </section>

      <WeekBoard
        weeklyPlan={weeklyPlan}
        builtInMap={builtInMap}
        customMap={customMap}
        candidateMap={candidateMap}
        nutritionMap={nutritionMap}
        equipment={equipment}
        ready={ready}
        onRerollDay={handleRerollDay}
        onOpenPicker={setPickingDay}
        onRemoveDish={removeRecipeFromDay}
      />

      {pickingDay && (
        <ManualPickerModal
          day={pickingDay}
          selectedIds={weeklyPlan[pickingDay]}
          allCandidates={allCandidates}
          builtInMap={builtInMap}
          equipment={equipment}
          onlyDoable={onlyDoable}
          onToggleDish={(id, title, alreadyAdded) => {
            if (alreadyAdded) {
              removeRecipeFromDay(pickingDay, id);
              setStatus(`已从${plannerDayLabels[pickingDay].short}移除「${title}」。`);
            } else {
              addRecipeToDay(pickingDay, id);
              setStatus(`已将「${title}」加入${plannerDayLabels[pickingDay].short}。`);
            }
          }}
          onClose={() => setPickingDay(null)}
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
    </div>
  );
}
