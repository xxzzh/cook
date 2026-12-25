"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { EquipmentConfirmModal } from "@/components/kitchen-equipment";
import type { RecipeCollection } from "@/data/collections";
import { tutorialIllustration } from "@/data/tutorials";
import { evaluateRecipeEquipment } from "@/lib/equipment";
import { useKitchen } from "@/lib/storage";
import type { DayKey, Ingredient } from "@/lib/types";

export type CollectionRecipeCard = {
  id: string;
  title: string;
  categoryTitle: string;
  timeMinutes: number;
  difficulty: string;
  illustration: string;
  ingredients: readonly Ingredient[];
  tools: readonly string[];
};

const dayPickerItems: { key: DayKey; label: string }[] = [
  { key: "mon", label: "周一" },
  { key: "tue", label: "周二" },
  { key: "wed", label: "周三" },
  { key: "thu", label: "周四" },
  { key: "fri", label: "周五" },
  { key: "sat", label: "周六" },
  { key: "sun", label: "周日" },
];

export function CollectionsView({
  collections,
  recipeMap,
}: {
  collections: readonly RecipeCollection[];
  recipeMap: Record<string, CollectionRecipeCard>;
}) {
  const {
    state: { progress, equipment },
    ready,
    addRecipeToDay,
    addIngredients,
  } = useKitchen();

  const [activeId, setActiveId] = useState<string>(collections[0]?.id ?? "");
  const [targetDay, setTargetDay] = useState<DayKey>("mon");
  const [notice, setNotice] = useState("");
  const [pendingAction, setPendingAction] = useState<
    | { kind: "planner"; recipe: CollectionRecipeCard }
    | { kind: "shopping"; recipe: CollectionRecipeCard }
    | null
  >(null);

  const completedSet = new Set(progress.completedRecipeIds);
  const current = collections.find((c) => c.id === activeId) ?? collections[0];
  if (!current) return null;

  const dishes = current.recipeIds
    .map((id) => recipeMap[id])
    .filter((item): item is CollectionRecipeCard => Boolean(item));

  return (
    <div className="collections-page detail-stack">
      <div className="collection-tabs-grid" role="tablist" aria-label="生活场景专题">
        {collections.map((col) => {
          const selected = col.id === current.id;
          return (
            <button
              key={col.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`collection-tab-card ${col.theme}${selected ? " active" : ""}`}
              onClick={() => {
                setActiveId(col.id);
                setNotice("");
              }}
            >
              <span className="eyebrow">{col.eyebrow}</span>
              <strong>{col.title}</strong>
              <small>{col.subtitle}</small>
              <span className="collection-count">{col.recipeIds.length} 道菜</span>
            </button>
          );
        })}
      </div>

      <section className={`panel collection-hero-card ${current.theme}`}>
        <div className="collection-hero-copy">
          <span className="eyebrow">{current.eyebrow}</span>
          <h2>{current.title}</h2>
          <p>{current.description}</p>
          <p className="collection-tip">
            <Icon name="sparkles" size={15} />
            <span>{current.tips}</span>
          </p>
        </div>

        <div className="collection-quick-bar">
          <label className="collection-day-select">
            <span>快捷排入：</span>
            <select
              value={targetDay}
              onChange={(event) => setTargetDay(event.target.value as DayKey)}
              aria-label="选择要排入一周菜单的星期"
            >
              {dayPickerItems.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <Link href="/planner" className="button outline small">
            <Icon name="calendar" size={14} /> 查看一周菜单
          </Link>
        </div>

        {notice && (
          <p className="inline-status" role="status" style={{ marginTop: 10 }}>
            {notice}{" "}
            <Link href="/planner" className="text-link">
              去周计划查看 <Icon name="arrow" size={13} />
            </Link>
          </p>
        )}
      </section>

      <ul className="recipe-catalog-grid">
        {dishes.map((recipe) => {
          const done = completedSet.has(recipe.id);
          return (
            <li key={recipe.id} className="catalog-card-wrap collection-dish-card">
              <Link href={`/recipes/${recipe.id}`} className="catalog-card">
                <span className="catalog-card-photo">
                  <Image
                    src={tutorialIllustration(recipe.illustration)}
                    alt={recipe.title}
                    fill
                    sizes="(max-width: 700px) 48vw, 300px"
                  />
                  <span className="cover-badge">{recipe.categoryTitle}</span>
                  {done && (
                    <span className="done-badge">
                      <Icon name="check" size={12} /> 已掌握
                    </span>
                  )}
                </span>
                <span className="catalog-card-copy">
                  <strong>{recipe.title}</strong>
                  <span className="catalog-card-meta">
                    <span>
                      <Icon name="clock" size={13} /> {recipe.timeMinutes} 分钟
                    </span>
                    <span>{recipe.difficulty}</span>
                  </span>
                </span>
              </Link>
              <div className="collection-card-actions">
                <button
                  type="button"
                  className="subtle-button"
                  disabled={!ready}
                  onClick={() => {
                    const check = evaluateRecipeEquipment(recipe, equipment);
                    if (!equipment.configured || !check.compatible) {
                      setPendingAction({ kind: "planner", recipe });
                      return;
                    }
                    addRecipeToDay(targetDay, recipe.id);
                    const dayLabel = dayPickerItems.find((d) => d.key === targetDay)?.label ?? "";
                    setNotice(`已把「${recipe.title}」加入${dayLabel}菜单。`);
                  }}
                >
                  <Icon name="calendar" size={13} /> 加入{dayPickerItems.find((d) => d.key === targetDay)?.label}
                </button>
                <button
                  type="button"
                  className="subtle-button"
                  disabled={!ready}
                  onClick={() => {
                    const check = evaluateRecipeEquipment(recipe, equipment);
                    if (!equipment.configured || !check.compatible) {
                      setPendingAction({ kind: "shopping", recipe });
                      return;
                    }
                    const added = addIngredients(recipe.id, recipe.ingredients);
                    if (added !== null) {
                      setNotice(
                        added > 0
                          ? `已把「${recipe.title}」的 ${added} 项食材加入购物清单。`
                          : `「${recipe.title}」的食材已在购物清单中。`,
                      );
                    }
                  }}
                >
                  <Icon name="bag" size={13} /> 加清单
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <EquipmentConfirmModal
        open={pendingAction !== null}
        actionTitle={
          pendingAction?.kind === "shopping"
            ? "加入购物清单前，先确认你的锅具与工具"
            : "加入一周菜单前，先确认你的锅具与工具"
        }
        dishes={
          pendingAction
            ? [{ id: pendingAction.recipe.id, title: pendingAction.recipe.title, tools: pendingAction.recipe.tools }]
            : []
        }
        onClose={() => setPendingAction(null)}
        onConfirm={(compatibleIds) => {
          const action = pendingAction;
          setPendingAction(null);
          if (!action || !compatibleIds.includes(action.recipe.id)) return;
          if (action.kind === "planner") {
            addRecipeToDay(targetDay, action.recipe.id);
            const dayLabel = dayPickerItems.find((d) => d.key === targetDay)?.label ?? "";
            setNotice(`已把「${action.recipe.title}」加入${dayLabel}菜单。`);
          } else {
            const added = addIngredients(action.recipe.id, action.recipe.ingredients);
            if (added !== null) {
              setNotice(
                added > 0
                  ? `已把「${action.recipe.title}」的 ${added} 项食材加入购物清单。`
                  : `「${action.recipe.title}」的食材已在购物清单中。`,
              );
            }
          }
        }}
      />
    </div>
  );
}
