"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { tutorialIllustration } from "@/data/tutorials";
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

type CravingKey = "all" | "egg" | "tofu" | "meat" | "veg" | "staple" | "soup";

const cravingOptions: { id: CravingKey; label: string; keywords: string[] }[] = [
  { id: "all", label: "不限食材", keywords: [] },
  { id: "egg", label: "鸡蛋", keywords: ["蛋"] },
  { id: "tofu", label: "豆腐 / 豆制品", keywords: ["豆腐", "豆干"] },
  { id: "meat", label: "鸡肉 / 猪肉 / 鱼", keywords: ["鸡", "肉", "鱼", "虾", "排", "鳕"] },
  { id: "veg", label: "清脆时蔬", keywords: ["菜", "菠菜", "西兰花", "黄瓜", "茄子", "椒", "菇", "豆芽", "白菜", "冬瓜"] },
  { id: "staple", label: "土豆 / 意面 / 主食", keywords: ["土豆", "面", "燕麦", "米", "粥", "吐司"] },
  { id: "soup", label: "热汤", keywords: ["汤", "羹"] },
];

export function DishChooser({
  recipes,
  challenges,
}: {
  recipes: readonly ChooserRecipe[];
  challenges: readonly ChooserChallenge[];
}) {
  const {
    state: { progress },
    addIngredients,
    toggleFavorite,
    ready,
  } = useKitchen();

  const [timeLimit, setTimeLimit] = useState<number>(0);
  const [cuisine, setCuisine] = useState<"all" | RecipeCategoryId>("all");
  const [difficulty, setDifficulty] = useState<"all" | "入门" | "基础" | "进阶">("all");
  const [craving, setCraving] = useState<CravingKey>("all");
  const [onlyUnfinished, setOnlyUnfinished] = useState(false);
  const [mealIndex, setMealIndex] = useState(0);
  const [mealStatus, setMealStatus] = useState("");

  const recipeMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const completedSet = useMemo(() => new Set(progress.completedRecipeIds), [progress.completedRecipeIds]);
  const favoriteSet = useMemo(() => new Set(progress.favoriteRecipeIds), [progress.favoriteRecipeIds]);

  const matches = useMemo(() => {
    const cravingMeta = cravingOptions.find((c) => c.id === craving);
    return recipes.filter((recipe) => {
      if (timeLimit > 0 && recipe.timeMinutes > timeLimit) return false;
      if (cuisine !== "all" && recipe.categoryId !== cuisine) return false;
      if (difficulty !== "all" && recipe.difficulty !== difficulty) return false;
      if (onlyUnfinished && completedSet.has(recipe.id)) return false;
      if (cravingMeta && cravingMeta.keywords.length > 0) {
        const haystack = `${recipe.title} ${recipe.ingredients.map((i) => i.name).join(" ")}`;
        if (!cravingMeta.keywords.some((kw) => haystack.includes(kw))) return false;
      }
      return true;
    });
  }, [recipes, timeLimit, cuisine, difficulty, craving, onlyUnfinished, completedSet]);

  const currentMeal = challenges[mealIndex % challenges.length];
  const mealDishes = currentMeal.dishes
    .map((dish) => ({ ...dish, recipe: recipeMap.get(dish.recipeId) }))
    .filter((item): item is { role: string; recipeId: string; recipe: ChooserRecipe } => Boolean(item.recipe));

  function addWholeMealToShopping() {
    let totalAdded = 0;
    for (const item of mealDishes) {
      const added = addIngredients(item.recipe.id, item.recipe.ingredients);
      if (added !== null) totalAdded += added;
    }
    setMealStatus(totalAdded > 0 ? `已将本桌 ${totalAdded} 项食材加入购物清单。` : "本桌食材均已在购物清单中。");
  }

  return (
    <div className="chooser-page">
      <section className="chooser-hero">
        <span className="eyebrow">TONIGHT&apos;S MENU · 30 SECONDS</span>
        <h1>
          先看手边有什么，再决定今晚炒哪道菜<span className="heading-dot">。</span>
        </h1>
        <p>
          按可支配时间、菜系、难度和手边食材即时筛选 {recipes.length} 道练习菜谱；或者直接一键生成「一荤一素一汤」菜单并导入购物清单。
        </p>
        <div className="chooser-stats">
          <span>
            <Icon name="utensils" size={15} /> {recipes.length} 道完整菜谱
          </span>
          <span>
            <Icon name="clock" size={15} /> 最快 9 分钟上桌
          </span>
          <span>
            <Icon name="bag" size={15} /> 支持一键生成采购清单
          </span>
        </div>
      </section>

      <section className="panel chooser-filters" aria-label="选菜筛选条件">
        <div className="chooser-filter-group">
          <span className="chooser-filter-label">预计耗时</span>
          <div className="pill-options">
            {[
              { value: 0, label: "不限时间" },
              { value: 12, label: "12 分钟极速" },
              { value: 18, label: "18 分钟内" },
              { value: 25, label: "25 分钟内" },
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
              { value: "all" as const, label: "中餐与西餐" },
              { value: "chinese" as const, label: "中国家常菜" },
              { value: "western" as const, label: "西餐日常料理" },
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
                {level === "all" ? "全部难度" : level}
              </button>
            ))}
          </div>
        </div>

        <div className="chooser-filter-group">
          <span className="chooser-filter-label">想吃 / 手边食材</span>
          <div className="pill-options">
            {cravingOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={craving === opt.id ? "active" : ""}
                onClick={() => setCraving(opt.id)}
              >
                {opt.label}
              </button>
            ))}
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
            为你匹配到 <strong>{matches.length}</strong> 道菜谱
          </span>
        </div>
      </section>

      {matches.length > 0 ? (
        <ul className="recipe-catalog-grid">
          {matches.map((recipe) => {
            const isDone = completedSet.has(recipe.id);
            const isFav = favoriteSet.has(recipe.id);
            return (
              <li key={recipe.id} className="catalog-card-wrap">
                <Link className="catalog-card" href={`/recipes/${recipe.id}`}>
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
      ) : (
        <div className="panel chooser-empty">
          <Icon name="compass" size={28} />
          <h3>当前组合太挑剔，没有刚好匹配的菜</h3>
          <p>放宽耗时或换一个食材分类，就能看到更多顺手的家常菜。</p>
          <button
            type="button"
            className="button outline"
            onClick={() => {
              setTimeLimit(0);
              setCuisine("all");
              setDifficulty("all");
              setCraving("all");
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
            <h2 id="meal-planner-title">想一次做一桌？试试「一荤一素一汤」搭配</h2>
            <p>
              当前搭配：<strong>{currentMeal.title}</strong> — {currentMeal.summary}
            </p>
          </div>
          <div className="row-actions">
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
            <button type="button" className="button dark" disabled={!ready} onClick={addWholeMealToShopping}>
              <Icon name="bag" size={15} /> 整桌加入购物清单
            </button>
          </div>
        </div>

        <ul className="challenge-dishes">
          {mealDishes.map(({ role, recipe }) => (
            <li key={role}>
              <Link href={`/recipes/${recipe.id}`}>
                <Image
                  className="challenge-dish-photo"
                  width={320}
                  height={180}
                  src={tutorialIllustration(recipe.illustration)}
                  alt={recipe.title}
                />
                <span className="stage-number">{role}</span>
                <strong>{recipe.title}</strong>
                <small>
                  {recipe.timeMinutes} 分钟 · {recipe.difficulty}
                </small>
              </Link>
            </li>
          ))}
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
    </div>
  );
}
