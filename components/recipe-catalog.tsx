"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/icon";
import { EmptyState, PageHeader } from "@/components/page-ui";
import { tutorialIllustration } from "@/data/tutorials";
import { evaluateRecipeEquipment, getMatchedAvoidances } from "@/lib/equipment";
import type { DietaryTag } from "@/lib/meal-planner-engine";
import { useKitchen } from "@/lib/storage";
import type { RecipeCategory } from "@/lib/types";

export type CatalogRecipeItem = {
  id: string;
  categoryId: RecipeCategory["id"];
  title: string;
  skillTitle: string;
  timeMinutes: number;
  difficulty: "入门" | "基础" | "进阶";
  servings: number;
  illustration: string;
  ingredientsSummary: string;
  tools: readonly string[];
  dietaryTags: readonly DietaryTag[];
};

export type CatalogCategoryItem = RecipeCategory & {
  count: number;
  coverIllustration?: string;
};

function RecipeCatalogInner({
  selected,
  categories,
  recipes,
}: {
  selected: CatalogCategoryItem;
  categories: readonly CatalogCategoryItem[];
  recipes: readonly CatalogRecipeItem[];
}) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";

  const {
    state: { progress, equipment },
    toggleFavorite,
    ready,
  } = useKitchen();

  const [query, setQuery] = useState(initialQ);
  const [difficulty, setDifficulty] = useState<"all" | "入门" | "基础" | "进阶">("all");
  const [dietFilter, setDietFilter] = useState<"all" | "fat-loss" | "weight-control" | "low-oil">("all");
  const [onlyDoable, setOnlyDoable] = useState(true);
  const [quickOnly, setQuickOnly] = useState(false);
  const [favOnly, setFavOnly] = useState(false);

  const completedSet = useMemo(() => new Set(progress.completedRecipeIds), [progress.completedRecipeIds]);
  const favoriteSet = useMemo(() => new Set(progress.favoriteRecipeIds), [progress.favoriteRecipeIds]);

  const categoryRecipes = useMemo(
    () => recipes.filter((recipe) => recipe.categoryId === selected.id),
    [recipes, selected.id],
  );

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categoryRecipes.filter((recipe) => {
      if (onlyDoable && !evaluateRecipeEquipment(recipe, equipment).compatible) return false;
      if (
        onlyDoable &&
        getMatchedAvoidances(
          { title: recipe.title, ingredientNames: recipe.ingredientsSummary.split(" · ") },
          equipment.avoidances,
        ).length > 0
      ) {
        return false;
      }
      if (difficulty !== "all" && recipe.difficulty !== difficulty) return false;
      if (dietFilter !== "all" && !recipe.dietaryTags.includes(dietFilter)) return false;
      if (quickOnly && recipe.timeMinutes > 15) return false;
      if (favOnly && !favoriteSet.has(recipe.id)) return false;
      if (q) {
        const text = `${recipe.title} ${recipe.skillTitle} ${recipe.ingredientsSummary}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [categoryRecipes, difficulty, dietFilter, onlyDoable, equipment, quickOnly, favOnly, favoriteSet, query]);

  return (
    <div className="inner-page">
      <PageHeader
        icon="utensils"
        eyebrow="RECIPE COLLECTION"
        title="菜谱分类"
        description="按菜系、难度与耗时挑一道菜，跟着清晰分步图解、克重说明与火候信号一步步练习。"
      />

      <nav className="cuisine-tabs" aria-label="按菜系浏览">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/recipes/category/${category.id}`}
            aria-current={category.id === selected.id ? "page" : undefined}
            className={`cuisine-tab ${category.theme}`}
          >
            <span className="cuisine-tab-photo">
              {category.coverIllustration ? (
                <Image
                  src={tutorialIllustration(category.coverIllustration)}
                  alt=""
                  fill
                  sizes="(max-width: 540px) 44px, 72px"
                />
              ) : (
                <Icon name="bowl" size={24} />
              )}
            </span>
            <span className="cuisine-tab-copy">
              <strong>{category.title}</strong>
              <small>{category.count ? `${category.count} 道菜谱` : "后续开放"}</small>
            </span>
          </Link>
        ))}
      </nav>

      <section aria-labelledby="cuisine-title">
        <header className="catalog-heading">
          <div>
            <h2 id="cuisine-title">{selected.title}</h2>
            {categoryRecipes.length > 0 && <p>{selected.description}</p>}
          </div>
          {categoryRecipes.length > 0 && (
            <span className="pill">
              显示 {filteredRecipes.length} / {categoryRecipes.length} 道
            </span>
          )}
        </header>

        {categoryRecipes.length > 0 && (
          <div className="catalog-toolbar">
            <div className="catalog-search">
              <Icon name="search" size={15} />
              <input
                type="search"
                aria-label="在当前菜系中筛选菜谱"
                placeholder="按菜名、食材或技能筛选…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button type="button" aria-label="清除筛选" onClick={() => setQuery("")}>
                  <Icon name="close" size={13} />
                </button>
              )}
            </div>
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
              <button
                type="button"
                className={onlyDoable ? "active" : ""}
                onClick={() => setOnlyDoable((v) => !v)}
              >
                <Icon name="pot" size={13} /> 当前锅具可做
              </button>
              {(
                [
                  ["fat-loss", "减脂餐"],
                  ["weight-control", "控体重"],
                  ["low-oil", "少油清爽"],
                ] as const
              ).map(([tag, label]) => (
                <button
                  key={tag}
                  type="button"
                  className={dietFilter === tag ? "active" : ""}
                  onClick={() => setDietFilter((cur) => (cur === tag ? "all" : tag))}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                className={quickOnly ? "active" : ""}
                onClick={() => setQuickOnly((v) => !v)}
              >
                ≤15 分钟
              </button>
              <button
                type="button"
                className={favOnly ? "active" : ""}
                onClick={() => setFavOnly((v) => !v)}
              >
                <Icon name={favOnly ? "heartFilled" : "heart"} size={13} /> 已收藏
              </button>
            </div>
          </div>
        )}

        {categoryRecipes.length === 0 ? (
          <div className="panel">
            <EmptyState
              icon="bowl"
              title={`${selected.title}后续开放`}
              description={selected.description}
              href="/recipes"
              action="浏览现有菜谱"
            />
          </div>
        ) : filteredRecipes.length > 0 ? (
          <ul className="recipe-catalog-grid">
            {filteredRecipes.map((recipe) => {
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
                        sizes="(max-width: 700px) 46vw, 310px"
                      />
                      {isDone && (
                        <span className="done-badge">
                          <Icon name="check" size={12} /> 已掌握
                        </span>
                      )}
                    </span>
                    <span className="catalog-card-copy">
                      <strong>{recipe.title}</strong>
                      <span className="catalog-skill">
                        <Icon name="target" size={14} />
                        {recipe.skillTitle}
                      </span>
                      <span className="catalog-ingredients">{recipe.ingredientsSummary}</span>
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
            <Icon name="search" size={26} />
            <h3>没有符合条件的菜谱</h3>
            <p>试试清空搜索词或放宽筛选条件。</p>
            <button
              type="button"
              className="button outline"
              onClick={() => {
                setQuery("");
                setDifficulty("all");
                setDietFilter("all");
                setOnlyDoable(false);
                setQuickOnly(false);
                setFavOnly(false);
              }}
            >
              重置筛选
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export function RecipeCatalog({
  selected,
  categories,
  recipes,
}: {
  selected: CatalogCategoryItem;
  categories: readonly CatalogCategoryItem[];
  recipes: readonly CatalogRecipeItem[];
}) {
  return (
    <Suspense fallback={<div className="panel muted">正在加载菜谱目录…</div>}>
      <RecipeCatalogInner selected={selected} categories={categories} recipes={recipes} />
    </Suspense>
  );
}
