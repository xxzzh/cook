"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { EquipmentConfirmModal, KitchenEquipmentBar } from "@/components/kitchen-equipment";
import { tutorialIllustration } from "@/data/tutorials";
import { evaluateRecipeEquipment } from "@/lib/equipment";
import {
  curatedWeekTemplates,
  filterCandidatesForOptions,
  generateSmartWeeklyPlan,
  getDietaryTags,
  plannerSeriesList,
  rerollSingleDayPlan,
  type CuratedWeekTemplate,
  type DietaryTag,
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

const dayLabels: Record<DayKey, { short: string; full: string; sub: string }> = {
  mon: { short: "周一", full: "星期一", sub: "开工节奏" },
  tue: { short: "周二", full: "星期二", sub: "营养均衡" },
  wed: { short: "周三", full: "星期三", sub: "周中换口味" },
  thu: { short: "周四", full: "星期四", sub: "轻盈不腻" },
  fri: { short: "周五", full: "星期五", sub: "轻松收尾" },
  sat: { short: "周六", full: "星期六", sub: "周末自在做" },
  sun: { short: "周日", full: "星期日", sub: "暖胃犒劳" },
};

type PickerFilter = "all" | "chinese" | "western" | "japanese" | "fat-loss" | "low-oil" | "weight-control" | "custom";

const pickerFilters: { id: PickerFilter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "fat-loss", label: "减脂餐" },
  { id: "weight-control", label: "控体重" },
  { id: "low-oil", label: "少油清爽" },
  { id: "chinese", label: "中餐" },
  { id: "western", label: "西餐" },
  { id: "japanese", label: "日餐" },
  { id: "custom", label: "私房菜" },
];

const tagBadges: Partial<Record<DietaryTag, string>> = {
  "fat-loss": "减脂",
  "low-oil": "少油",
  "weight-control": "控体重",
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
  const [searchQuery, setSearchQuery] = useState("");
  const [pickerFilter, setPickerFilter] = useState<PickerFilter>("all");
  const [status, setStatus] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const builtInMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const customMap = useMemo(() => new Map(customRecipes.map((r) => [r.id, r])), [customRecipes]);

  const nutritionMap = useMemo(() => {
    const map = new Map<string, { perServingKcal: number; perServingProteinG: number }>();
    for (const r of recipes) {
      map.set(r.id, estimateRecipeNutrition(r.ingredients, r.servings));
    }
    for (const c of customRecipes) {
      map.set(c.id, estimateRecipeNutrition(c.ingredients, c.servings));
    }
    return map;
  }, [recipes, customRecipes]);

  const compatibleBuiltInCount = useMemo(
    () =>
      recipes.filter((r) => evaluateRecipeEquipment(r, equipment).compatible).length,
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

  const candidateMap = useMemo(
    () => new Map(allCandidates.map((c) => [c.id, c])),
    [allCandidates],
  );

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

  const allPlannedIds = useMemo(
    () => dayKeys.flatMap((day) => weeklyPlan[day]),
    [weeklyPlan],
  );
  const uniqueRecipeCount = new Set(allPlannedIds).size;

  const pickerOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allCandidates.map((c) => {
      const builtIn = builtInMap.get(c.id);
      const tags = getDietaryTags(c);
      const equipCheck = builtIn
        ? evaluateRecipeEquipment(builtIn, equipment)
        : { compatible: true, missingRequired: [], tips: [] };
      return {
        id: c.id,
        title: c.categoryId === "custom" ? `${c.title}（私房菜）` : c.title,
        categoryId: c.categoryId,
        tags,
        equipCheck,
        meta: builtIn
          ? `${builtIn.categoryTitle} · ${builtIn.timeMinutes} 分钟 · ${builtIn.difficulty}`
          : `${c.difficulty} · ${c.timeMinutes} 分钟`,
        illustration: builtIn?.illustration ?? null,
      };
    });

    return list.filter((item) => {
      if (onlyDoable && !item.equipCheck.compatible) return false;
      if (pickerFilter === "chinese" && item.categoryId !== "chinese") return false;
      if (pickerFilter === "western" && item.categoryId !== "western") return false;
      if (pickerFilter === "japanese" && item.categoryId !== "japanese") return false;
      if (pickerFilter === "custom" && item.categoryId !== "custom") return false;
      if (
        (pickerFilter === "fat-loss" || pickerFilter === "low-oil" || pickerFilter === "weight-control") &&
        !item.tags.includes(pickerFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return `${item.title} ${item.meta}`.toLowerCase().includes(q);
    });
  }, [allCandidates, builtInMap, equipment, onlyDoable, pickerFilter, searchQuery]);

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

  function handleSmartClick() {
    if (!equipment.configured) {
      setPendingAction({ type: "smart-generate" });
      return;
    }
    runSmartGenerate(equipment);
  }

  function handleTemplateClick(tpl: CuratedWeekTemplate) {
    if (!equipment.configured) {
      setPendingAction({ type: "apply-template", template: tpl });
      return;
    }
    runApplyTemplate(tpl, equipment);
  }

  function handleExportClick() {
    const plannedBuiltIns = [...new Set(allPlannedIds)]
      .map((id) => builtInMap.get(id))
      .filter((r): r is PlannerRecipe => Boolean(r));
    const hasIncompatible = plannedBuiltIns.some((r) => !evaluateRecipeEquipment(r, equipment).compatible);

    if (!equipment.configured || hasIncompatible) {
      setPendingAction({ type: "export-shopping" });
      return;
    }
    runExportShopping();
  }

  function handleRerollDay(day: DayKey) {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    const nextIds = rerollSingleDayPlan(day, weeklyPlan, allCandidates, {
      ...smartOptions,
      seed: nextSeed,
    });
    setWeeklyPlan({ ...weeklyPlan, [day]: nextIds });
    setStatus(`已按当前偏好和锅具为${dayLabels[day].full}换了一组做得出来的菜。`);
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

      {/* Smart Series Generator Studio */}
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
                onClick={() => {
                  setSeriesId(series.id);
                  if (series.id === "chinese-home") setCuisineFilter("chinese");
                  else if (series.id === "western-daily") setCuisineFilter("western");
                  else if (series.id === "japanese-comfort") setCuisineFilter("japanese");
                  else setCuisineFilter("all");
                }}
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
                  onClick={() => setCuisineFilter(val)}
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
                  onClick={() => setDishesPerDay(val)}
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
                  onClick={() => setMaxTimeMinutes(val)}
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
                checked={avoidSpicy}
                onChange={(e) => setAvoidSpicy(e.target.checked)}
              />
              <span>不吃辣（避开辣椒 / 豆瓣酱）</span>
            </label>
            {customRecipes.length > 0 && (
              <label className="checkbox-pill">
                <input
                  type="checkbox"
                  checked={includeCustom}
                  onChange={(e) => setIncludeCustom(e.target.checked)}
                />
                <span>纳入我的私房菜（{customRecipes.length} 道）</span>
              </label>
            )}
          </div>

          <div className="row-actions">
            <button
              type="button"
              className="button dark"
              disabled={!ready}
              onClick={handleSmartClick}
            >
              <Icon name="shuffle" size={16} /> 智能排一周（{activeSeriesMeta.shortTitle}）
            </button>
            <button
              type="button"
              className="button outline"
              onClick={() => setShowTemplates((v) => !v)}
            >
              {showTemplates ? "收起精选周模板" : "展开 6 套精选周模板"}
            </button>
          </div>
        </div>
      </section>

      {/* 6 Curated Ready-to-Use Templates */}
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
                onClick={() => handleTemplateClick(tpl)}
              >
                <span className="template-tag">{tpl.seriesLabel}</span>
                <strong>{tpl.title}</strong>
                <small>{tpl.desc}</small>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Current Plan Summary & Export */}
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
              onClick={handleExportClick}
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

      {/* 7-Day Grid */}
      <div className="week-grid">
        {dayKeys.map((day) => {
          const dayIds = weeklyPlan[day];
          const meta = dayLabels[day];
          const dayKcal = dayIds.reduce((sum, id) => sum + (nutritionMap.get(id)?.perServingKcal ?? 0), 0);
          const dayProtein = dayIds.reduce((sum, id) => sum + (nutritionMap.get(id)?.perServingProteinG ?? 0), 0);

          return (
            <section key={day} className="panel day-card" aria-label={meta.full}>
              <div className="day-card-head">
                <div>
                  <strong>{meta.short}</strong>
                  <small>{meta.sub}</small>
                  {dayIds.length > 0 && (
                    <span className="day-nutrition-pill">
                      约 {dayKcal} kcal · 蛋白 {dayProtein}g/人
                    </span>
                  )}
                </div>
                <div className="day-head-actions">
                  <button
                    type="button"
                    className="subtle-button"
                    disabled={!ready}
                    title={`按当前系列和锅具为${meta.short}智能换一组菜`}
                    onClick={() => handleRerollDay(day)}
                  >
                    <Icon name="shuffle" size={13} /> 换这天
                  </button>
                  <button
                    type="button"
                    className="button outline small"
                    disabled={!ready}
                    onClick={() => {
                      setPickingDay(day);
                      setSearchQuery("");
                      setPickerFilter("all");
                    }}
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
                              <Image
                                src={tutorialIllustration(builtIn.illustration)}
                                alt=""
                                fill
                                sizes="48px"
                              />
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
                          onClick={() => removeRecipeFromDay(day, id)}
                        >
                          <Icon name="close" size={14} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {/* Upgraded Manual Recipe Picker Modal */}
      {pickingDay && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`为${dayLabels[pickingDay].full}自选菜谱`}
          onClick={() => setPickingDay(null)}
        >
          <div className="settings-dialog picker-dialog" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="icon-btn modal-close"
              aria-label="关闭选菜弹窗"
              onClick={() => setPickingDay(null)}
            >
              <Icon name="close" size={18} />
            </button>
            <span className="eyebrow">MANUAL PICK · {dayLabels[pickingDay].short}</span>
            <h2>给{dayLabels[pickingDay].full}自选菜谱</h2>

            <div className="catalog-search picker-search">
              <Icon name="search" size={15} />
              <input
                type="search"
                placeholder="搜菜名、三文鱼、虾仁、豆腐、咖喱…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                autoFocus
              />
            </div>

            <div className="pill-options picker-filter-pills">
              {pickerFilters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={pickerFilter === f.id ? "active" : ""}
                  onClick={() => setPickerFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <ul className="picker-list">
              {pickerOptions.length === 0 ? (
                <li className="day-empty" style={{ textAlign: "center" }}>
                  当前筛选或锅具条件下暂无匹配菜谱，可放宽条件或修改锅具设置。
                </li>
              ) : (
                pickerOptions.map((item) => {
                  const alreadyAdded = weeklyPlan[pickingDay].includes(item.id);
                  const badges = item.tags
                    .map((t) => tagBadges[t])
                    .filter(Boolean)
                    .slice(0, 2);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`picker-row${alreadyAdded ? " added" : ""}`}
                        onClick={() => {
                          if (alreadyAdded) {
                            removeRecipeFromDay(pickingDay, item.id);
                            setStatus(`已从${dayLabels[pickingDay].short}移除「${item.title}」。`);
                          } else {
                            addRecipeToDay(pickingDay, item.id);
                            setStatus(`已将「${item.title}」加入${dayLabels[pickingDay].short}。`);
                          }
                        }}
                      >
                        {item.illustration ? (
                          <span className="day-dish-thumb">
                            <Image
                              src={tutorialIllustration(item.illustration)}
                              alt=""
                              fill
                              sizes="44px"
                            />
                          </span>
                        ) : (
                          <span className="day-dish-thumb custom-thumb">
                            <Icon name="utensils" size={16} />
                          </span>
                        )}
                        <span className="picker-row-copy">
                          <strong>{item.title}</strong>
                          <small>
                            {item.meta}
                            {badges.length > 0 && ` · ${badges.join(" / ")}`}
                          </small>
                          {!item.equipCheck.compatible && (
                            <span className="equip-missing-inline">
                              <Icon name="warning" size={11} /> 缺 {item.equipCheck.missingRequired.join("、")}
                            </span>
                          )}
                        </span>
                        <span className="picker-row-action">
                          {alreadyAdded ? (
                            <>
                              <Icon name="check" size={14} /> 已选（点取消）
                            </>
                          ) : (
                            <>
                              <Icon name="plus" size={14} /> 加入
                            </>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </div>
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
          if (action.type === "smart-generate") {
            runSmartGenerate(nextEquipment);
          } else if (action.type === "apply-template") {
            runApplyTemplate(action.template, nextEquipment);
          } else if (action.type === "export-shopping") {
            runExportShopping(compatibleIds);
          }
        }}
      />
    </div>
  );
}
