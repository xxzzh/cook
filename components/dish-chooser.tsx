"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { EquipmentConfirmModal, KitchenEquipmentBar } from "@/components/kitchen-equipment";
import { MultiDishCookTrigger } from "@/components/multi-dish-cook-mode";
import { tutorialIllustration } from "@/data/tutorials";
import { evaluateRecipeEquipment, getMatchedAvoidances } from "@/lib/equipment";
import { evaluateFridgeMatch, fridgePresets } from "@/lib/fridge";
import { useKitchen } from "@/lib/storage";
import type { Ingredient, RecipeCategoryId } from "@/lib/types";

export type ChooserRecipe = {
  id: string;
  title: string;
  categoryId: RecipeCategoryId;
  categoryTitle: string;
  skillTitle: string;
  timeMinutes: number;
  difficulty: "入门" | "基础" | "进阶";
  servings: number;
  illustration: string;
  ingredients: readonly Ingredient[];
  tools: readonly string[];
};

export type ChooserChallenge = {
  id: string;
  title: string;
  summary: string;
  dishes: { role: string; recipeId: string }[];
};

export function DishChooser({
  recipes,
  challenges,
}: {
  recipes: readonly ChooserRecipe[];
  challenges: readonly ChooserChallenge[];
}) {
  const {
    state: { progress, equipment },
    addIngredients,
    toggleFavorite,
    ready,
  } = useKitchen();

  const [timeLimit, setTimeLimit] = useState<number>(0);
  const [cuisine, setCuisine] = useState<"all" | RecipeCategoryId>("all");
  const [difficulty, setDifficulty] = useState<"all" | "入门" | "基础" | "进阶">("all");
  const [fridgeSelected, setFridgeSelected] = useState<string[]>([]);
  const [onlyUnfinished, setOnlyUnfinished] = useState(false);
  const [onlyDoable, setOnlyDoable] = useState(true);
  const [visibleLimit, setVisibleLimit] = useState(12);
  const [mealIndex, setMealIndex] = useState(0);
  const [mealStatus, setMealStatus] = useState("");
  const [missingNotice, setMissingNotice] = useState<Record<string, string>>({});
  const [pendingShop, setPendingShop] = useState<
    | { kind: "meal" }
    | { kind: "missing"; recipe: ChooserRecipe; missing: readonly Ingredient[] }
    | null
  >(null);

  const compatibleCount = useMemo(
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

  const recipeMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const completedSet = useMemo(() => new Set(progress.completedRecipeIds), [progress.completedRecipeIds]);
  const favoriteSet = useMemo(() => new Set(progress.favoriteRecipeIds), [progress.favoriteRecipeIds]);

  function toggleFridgeItem(id: string) {
    setFridgeSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  const matchedRecipes = useMemo(() => {
    const base = recipes.filter((recipe) => {
      if (onlyDoable && !evaluateRecipeEquipment(recipe, equipment).compatible) return false;
      if (
        onlyDoable &&
        getMatchedAvoidances(
          { title: recipe.title, ingredientNames: recipe.ingredients.map((i) => i.name) },
          equipment.avoidances,
        ).length > 0
      ) {
        return false;
      }
      if (timeLimit > 0 && recipe.timeMinutes > timeLimit) return false;
      if (cuisine !== "all" && recipe.categoryId !== cuisine) return false;
      if (difficulty !== "all" && recipe.difficulty !== difficulty) return false;
      if (onlyUnfinished && completedSet.has(recipe.id)) return false;
      return true;
    });

    if (fridgeSelected.length === 0) {
      return base.map((recipe) => ({ recipe, match: null }));
    }

    return base
      .map((recipe) => ({
        recipe,
        match: evaluateFridgeMatch(recipe.ingredients, fridgeSelected),
      }))
      .filter((entry) => entry.match.matchedCore.length > 0)
      .sort((a, b) => {
        if (b.match.ratio !== a.match.ratio) return b.match.ratio - a.match.ratio;
        if (a.match.missingCore.length !== b.match.missingCore.length) {
          return a.match.missingCore.length - b.match.missingCore.length;
        }
        return a.recipe.timeMinutes - b.recipe.timeMinutes;
      });
  }, [recipes, timeLimit, cuisine, difficulty, fridgeSelected, onlyUnfinished, onlyDoable, equipment, completedSet]);

  const currentMeal = challenges[mealIndex % challenges.length];
  const mealDishes = currentMeal.dishes
    .map((dish) => ({ ...dish, recipe: recipeMap.get(dish.recipeId) }))
    .filter((item): item is { role: string; recipeId: string; recipe: ChooserRecipe } => Boolean(item.recipe));

  function executeAddWholeMeal(allowedIds?: string[]) {
    const allowedSet = allowedIds ? new Set(allowedIds) : null;
    let totalAdded = 0;
    for (const item of mealDishes) {
      if (allowedSet && !allowedSet.has(item.recipe.id)) continue;
      const added = addIngredients(item.recipe.id, item.recipe.ingredients);
      if (added !== null) totalAdded += added;
    }
    setMealStatus(totalAdded > 0 ? `已将可做菜谱共 ${totalAdded} 项食材加入购物清单。` : "本桌食材均已在购物清单中。");
  }

  function addWholeMealToShopping() {
    const hasIncompat = mealDishes.some((d) => !evaluateRecipeEquipment(d.recipe, equipment).compatible);
    if (!equipment.configured || hasIncompat) {
      setPendingShop({ kind: "meal" });
      return;
    }
    executeAddWholeMeal();
  }

  function executeAddMissing(recipeId: string, missing: readonly Ingredient[]) {
    const added = addIngredients(recipeId, missing);
    if (added !== null) {
      setMissingNotice((prev) => ({
        ...prev,
        [recipeId]: added > 0 ? `已加 ${added} 项缺料` : "缺料已在清单中",
      }));
    }
  }

  function addMissingToShopping(recipe: ChooserRecipe, missing: readonly Ingredient[]) {
    if (!equipment.configured || !evaluateRecipeEquipment(recipe, equipment).compatible) {
      setPendingShop({ kind: "missing", recipe, missing });
      return;
    }
    executeAddMissing(recipe.id, missing);
  }

  return (
    <div className="chooser-page">
      <section className="chooser-hero">
        <span className="eyebrow">FRIDGE MATCHER &amp; TONIGHT&apos;S MENU</span>
        <h1>
          冰箱里有什么，今晚就做什么<span className="heading-dot">。</span>
        </h1>
        <p>
          多选你手边现有的食材，自动按匹配度排出「可直接开炒」与「只差 1 样」的菜谱，支持一键把缺的那样配料加入购物清单。
        </p>
        <div className="chooser-stats">
          <span>
            <Icon name="utensils" size={15} /> {recipes.length} 道中/西/日菜谱
          </span>
          <span>
            <Icon name="sparkles" size={15} /> 支持冰箱多选反查
          </span>
          <span>
            <Icon name="bag" size={15} /> 缺料一键导入清单
          </span>
        </div>
      </section>

      <div style={{ marginBottom: 20 }}>
        <KitchenEquipmentBar
          title="先确认我的锅具与工具（确保推荐的菜当前做得出来）"
          compatibleCount={compatibleCount}
          totalCount={recipes.length}
          strictOnly={onlyDoable}
          onToggleStrict={setOnlyDoable}
        />
      </div>

      <section className="panel chooser-filters" aria-label="选菜与冰箱反查条件">
        <div className="chooser-filter-group">
          <div className="fridge-head-row">
            <span className="chooser-filter-label">
              冰箱 / 手边现有食材（可多选，油盐酱醋默认常备）
            </span>
            {fridgeSelected.length > 0 && (
              <button type="button" className="subtle-button" onClick={() => setFridgeSelected([])}>
                清空已选 ({fridgeSelected.length})
              </button>
            )}
          </div>
          <div className="pill-options fridge-options">
            {fridgePresets.map((item) => {
              const selected = fridgeSelected.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={selected ? "active" : ""}
                  onClick={() => toggleFridgeItem(item.id)}
                >
                  {selected && <Icon name="check" size={13} />}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="chooser-subfilters">
          <div className="chooser-filter-group">
            <span className="chooser-filter-label">预计耗时</span>
            <div className="pill-options">
              {[
                { value: 0, label: "不限" },
                { value: 12, label: "≤12 分钟" },
                { value: 18, label: "≤18 分钟" },
                { value: 25, label: "≤25 分钟" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={timeLimit === opt.value ? "active" : ""}
                  onClick={() => setTimeLimit(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="chooser-filter-group">
            <span className="chooser-filter-label">菜系风味</span>
            <div className="pill-options">
              {[
                { value: "all" as const, label: "全部菜系" },
                { value: "chinese" as const, label: "中国家常菜" },
                { value: "western" as const, label: "西餐日常" },
                { value: "japanese" as const, label: "日餐日常" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={cuisine === opt.value ? "active" : ""}
                  onClick={() => setCuisine(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="chooser-filter-group">
            <span className="chooser-filter-label">练习难度</span>
            <div className="pill-options">
              {(["all", "入门", "基础", "进阶"] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  className={difficulty === level ? "active" : ""}
                  onClick={() => setDifficulty(level)}
                >
                  {level === "all" ? "全部" : level}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="chooser-filter-foot">
          <label className="checkbox-pill">
            <input
              type="checkbox"
              checked={onlyUnfinished}
              onChange={(event) => setOnlyUnfinished(event.target.checked)}
            />
            <span>只看还没做过的新菜</span>
          </label>
          <span className="chooser-match-count">
            为你匹配到 <strong>{matchedRecipes.length}</strong> 道菜谱
            {fridgeSelected.length > 0 && "（已按现有食材匹配度排序）"}
          </span>
        </div>
      </section>

      {matchedRecipes.length > 0 ? (
        <>
          <ul className="recipe-catalog-grid">
            {matchedRecipes.slice(0, visibleLimit).map(({ recipe, match }) => {
            const isDone = completedSet.has(recipe.id);
            const isFav = favoriteSet.has(recipe.id);
            const readyToCook = match !== null && match.missingCore.length === 0;
            const missingNames = match ? match.missingCore.map((i) => i.name).join("、") : "";
            return (
              <li key={recipe.id} className="catalog-card-wrap">
                <div className="catalog-card">
                  <Link href={`/recipes/${recipe.id}`} className="catalog-card-main-link">
                    <span className="catalog-card-photo">
                      <Image
                        src={tutorialIllustration(recipe.illustration)}
                        alt={recipe.title}
                        fill
                        sizes="(max-width: 700px) 50vw, 310px"
                      />
                      <span className="cover-badge">{recipe.categoryTitle}</span>
                      {isDone && (
                        <span className="done-badge">
                          <Icon name="check" size={12} /> 已掌握
                        </span>
                      )}
                    </span>
                    <span className="catalog-card-copy">
                      <strong>{recipe.title}</strong>
                      {match && (
                        <span className={`fridge-match-tag${readyToCook ? " ready" : ""}`}>
                          <Icon name={readyToCook ? "circleCheck" : "sparkles"} size={13} />
                          {readyToCook
                            ? "主料齐备 · 可直接开炒"
                            : `还差 ${match.missingCore.length} 样：${missingNames}`}
                        </span>
                      )}
                      <span className="catalog-skill">
                        <Icon name="target" size={13} />
                        {recipe.skillTitle}
                      </span>
                      <span className="catalog-ingredients">
                        {recipe.ingredients
                          .slice(0, 4)
                          .map((i) => i.name)
                          .join(" · ")}
                      </span>
                      <span className="catalog-card-meta">
                        <span>
                          <Icon name="clock" size={13} />
                          {recipe.timeMinutes} 分钟
                        </span>
                        <span>{recipe.difficulty}</span>
                        <span>{recipe.servings} 人份</span>
                      </span>
                    </span>
                  </Link>

                  {match && match.missingCore.length > 0 && (
                    <div className="fridge-missing-action">
                      <button
                        type="button"
                        className="missing-add-btn"
                        disabled={!ready}
                        onClick={() => addMissingToShopping(recipe, match.missingCore)}
                      >
                        <Icon name="plus" size={13} />
                        {missingNotice[recipe.id] ?? `把缺的 ${match.missingCore.length} 样加进清单`}
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className={`fav-float-btn${isFav ? " active" : ""}`}
                  aria-label={isFav ? `取消收藏 ${recipe.title}` : `收藏 ${recipe.title}`}
                  disabled={!ready}
                  onClick={() => toggleFavorite(recipe.id)}
                >
                  <Icon name={isFav ? "heartFilled" : "heart"} size={15} />
                </button>
              </li>
            );
          })}
          </ul>
          {matchedRecipes.length > visibleLimit && (
            <div className="chooser-load-more">
              <button
                type="button"
                className="button outline"
                onClick={() => setVisibleLimit((n) => n + 18)}
              >
                展开更多匹配菜谱（还剩 {matchedRecipes.length - visibleLimit} 道）
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="panel chooser-empty">
          <Icon name="compass" size={28} />
          <h3>当前条件组合没有匹配的菜</h3>
          <p>减少部分食材限制或放宽耗时，就能看到更多顺手的家常菜。</p>
          <button
            type="button"
            className="button outline"
            onClick={() => {
              setTimeLimit(0);
              setCuisine("all");
              setDifficulty("all");
              setFridgeSelected([]);
              setOnlyUnfinished(false);
            }}
          >
            重置全部筛选
          </button>
        </div>
      )}

      <section className="panel meal-planner-card" aria-labelledby="meal-planner-title">
        <div className="meal-planner-head">
          <div>
            <span className="eyebrow">ONE-CLICK TABLE PLANNER</span>
            <h2 id="meal-planner-title">想一次做一桌？试试「一桌三菜」经典搭配</h2>
            <p>
              当前搭配：<strong>{currentMeal.title}</strong> — {currentMeal.summary}
            </p>
          </div>
          <div className="row-actions">
            <MultiDishCookTrigger
              variant="dark"
              label="统筹同时做这桌"
              recipeIds={mealDishes.map((d) => d.recipe.id)}
            />
            <button
              type="button"
              className="button outline"
              onClick={() => {
                setMealIndex((i) => (i + 1) % challenges.length);
                setMealStatus("");
              }}
            >
              <Icon name="shuffle" size={15} /> 换一桌搭配
            </button>
            <button type="button" className="button outline" disabled={!ready} onClick={addWholeMealToShopping}>
              <Icon name="bag" size={15} /> 整桌加入购物清单
            </button>
          </div>
        </div>

        <ul className="challenge-dishes">
          {mealDishes.map(({ role, recipe }) => {
            const displayRole = recipe.id === "fried-egg" && role === "荤菜" ? "主菜（蛋类）" : role;
            return (
              <li key={role}>
                <Link href={`/recipes/${recipe.id}`}>
                  <Image
                    className="challenge-dish-photo"
                    width={320}
                    height={180}
                    src={tutorialIllustration(recipe.illustration)}
                    alt={recipe.title}
                  />
                  <span className="stage-number">{displayRole}</span>
                  <strong>{recipe.title}</strong>
                  <small>
                    {recipe.timeMinutes} 分钟 · {recipe.difficulty}
                  </small>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="meal-planner-foot">
          <Link href={`/challenges/${currentMeal.id}`} className="text-button">
            查看这桌菜的统筹出菜顺序与评分表 <Icon name="arrow" size={14} />
          </Link>
          {mealStatus && (
            <span className="inline-status" role="status">
              {mealStatus}{" "}
              <Link href="/shopping" className="text-link">
                打开购物清单
              </Link>
            </span>
          )}
        </div>
      </section>

      <EquipmentConfirmModal
        open={pendingShop !== null}
        actionTitle="加入购物清单前，先确认你的锅具与工具"
        dishes={
          pendingShop?.kind === "meal"
            ? mealDishes.map((d) => ({ id: d.recipe.id, title: d.recipe.title, tools: d.recipe.tools }))
            : pendingShop?.kind === "missing"
              ? [{ id: pendingShop.recipe.id, title: pendingShop.recipe.title, tools: pendingShop.recipe.tools }]
              : []
        }
        onClose={() => setPendingShop(null)}
        onConfirm={(compatibleIds) => {
          const action = pendingShop;
          setPendingShop(null);
          if (!action) return;
          if (action.kind === "meal") {
            executeAddWholeMeal(compatibleIds);
          } else if (compatibleIds.includes(action.recipe.id)) {
            executeAddMissing(action.recipe.id, action.missing);
          }
        }}
      />
    </div>
  );
}
