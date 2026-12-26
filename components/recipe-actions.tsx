"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { EquipmentConfirmModal } from "@/components/kitchen-equipment";
import { evaluateRecipeEquipment, getMatchedAvoidances, summarizeEquipment } from "@/lib/equipment";
import { scaleAmount } from "@/lib/shopping-merge";
import { dayKeys, useKitchen } from "@/lib/storage";
import type { DayKey, Ingredient } from "@/lib/types";
import { explainIngredientUnit } from "@/lib/units";

const shortDayLabels: Record<DayKey, string> = {
  mon: "周一",
  tue: "周二",
  wed: "周三",
  thu: "周四",
  fri: "周五",
  sat: "周六",
  sun: "周日",
};

export function CompletionButton({ type, id }: { type: "skill" | "recipe"; id: string }) {
  const {
    state: { progress },
    toggleCompletion,
    ready,
  } = useKitchen();
  const complete = (type === "skill" ? progress.completedSkillIds : progress.completedRecipeIds).includes(id);
  return (
    <button
      type="button"
      className={`button ${complete ? "done" : "dark"}`}
      aria-pressed={complete}
      disabled={!ready}
      onClick={() => toggleCompletion(type, id)}
    >
      <Icon name="circleCheck" size={18} />
      {complete ? "已完成 · 点击取消" : "标记完成"}
    </button>
  );
}

export function FavoriteRecipeButton({ id }: { id: string }) {
  const {
    state: { progress },
    toggleFavorite,
    ready,
  } = useKitchen();
  const fav = progress.favoriteRecipeIds.includes(id);
  return (
    <button
      type="button"
      className={`button ${fav ? "fav-active" : "outline"}`}
      aria-pressed={fav}
      disabled={!ready}
      onClick={() => toggleFavorite(id)}
    >
      <Icon name={fav ? "heartFilled" : "heart"} size={17} />
      {fav ? "已收藏" : "收藏菜谱"}
    </button>
  );
}

export function RecipeEquipmentBanner({
  id,
  title,
  tools,
  ingredientNames = [],
  perServingKcal,
  perServingProteinG,
}: {
  id: string;
  title: string;
  tools: readonly string[];
  ingredientNames?: readonly string[];
  perServingKcal: number;
  perServingProteinG: number;
}) {
  const {
    state: { equipment },
  } = useKitchen();
  const [modalOpen, setModalOpen] = useState(false);

  const check = evaluateRecipeEquipment({ id, title, tools }, equipment);
  const avoidHits = getMatchedAvoidances({ title, ingredientNames }, equipment.avoidances);

  return (
    <div className={`recipe-equip-banner${check.compatible && avoidHits.length === 0 ? "" : " warn"}`}>
      <div className="recipe-equip-main">
        <div className="recipe-equip-row">
          <span className="recipe-nut-chip">
            <Icon name="sparkles" size={13} /> 约 {perServingKcal} kcal · 蛋白 {perServingProteinG}g / 人份
          </span>
          <span className={`recipe-equip-status${check.compatible ? " ok" : " missing"}`}>
            <Icon name={check.compatible ? "circleCheck" : "warning"} size={14} />
            {check.compatible
              ? `当前装备可做（${summarizeEquipment(equipment)}）`
              : `缺少必要锅具：${check.missingRequired.join("、")}`}
          </span>
          {avoidHits.length > 0 && (
            <span className="recipe-equip-status missing">
              <Icon name="warning" size={14} /> 含你设置的忌口：{avoidHits.join("、")}（可看下方缺料替换）
            </span>
          )}
        </div>
        {check.tips.length > 0 && (
          <p className="recipe-equip-tip">
            <strong>专属锅具提示：</strong>
            {check.tips[0]}
          </p>
        )}
      </div>

      <button type="button" className="button outline small" onClick={() => setModalOpen(true)}>
        <Icon name="sliders" size={13} /> {equipment.configured ? "修改锅具" : "设置我的锅具"}
      </button>

      <EquipmentConfirmModal
        open={modalOpen}
        actionTitle="设置我的锅具与工具"
        dishes={[{ id, title, tools }]}
        onClose={() => setModalOpen(false)}
        onConfirm={() => setModalOpen(false)}
      />
    </div>
  );
}

export function QuickPlanButton({
  id,
  title,
  tools,
}: {
  id: string;
  title: string;
  tools: readonly string[];
}) {
  const {
    state: { weeklyPlan, equipment },
    addRecipeToDay,
    removeRecipeFromDay,
    ready,
  } = useKitchen();
  const [open, setOpen] = useState(false);
  const [confirmDay, setConfirmDay] = useState<DayKey | null>(null);
  const [notice, setNotice] = useState("");

  const plannedDays = dayKeys.filter((d) => weeklyPlan[d].includes(id));

  function handleToggleDay(day: DayKey) {
    if (weeklyPlan[day].includes(id)) {
      removeRecipeFromDay(day, id);
      setNotice(`已从${shortDayLabels[day]}移出`);
      return;
    }
    const check = evaluateRecipeEquipment({ id, title, tools }, equipment);
    if (!equipment.configured || !check.compatible) {
      setConfirmDay(day);
      return;
    }
    addRecipeToDay(day, id);
    setNotice(`已排入${shortDayLabels[day]}`);
  }

  return (
    <div className="quick-plan-wrap">
      <button
        type="button"
        className={`button outline${plannedDays.length > 0 ? " plan-active" : ""}`}
        disabled={!ready}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="calendar" size={16} />
        {plannedDays.length > 0
          ? `已排入 ${plannedDays.map((d) => shortDayLabels[d]).join("、")}`
          : "加入一周菜单"}
      </button>

      {open && (
        <div className="quick-plan-popover" role="group" aria-label="选择要排入的星期">
          <div className="quick-plan-days">
            {dayKeys.map((day) => {
              const active = weeklyPlan[day].includes(id);
              return (
                <button
                  key={day}
                  type="button"
                  className={active ? "active" : ""}
                  onClick={() => handleToggleDay(day)}
                >
                  {active && <Icon name="check" size={11} />}
                  {shortDayLabels[day]}
                </button>
              );
            })}
          </div>
          <div className="quick-plan-foot">
            <span>{notice || "点一下即可排入或取消"}</span>
            <Link href="/planner" className="text-link">
              看整周菜单
            </Link>
          </div>
        </div>
      )}

      <EquipmentConfirmModal
        open={confirmDay !== null}
        actionTitle="排入一周菜单前，先确认你的锅具与工具"
        dishes={[{ id, title, tools }]}
        onClose={() => setConfirmDay(null)}
        onConfirm={(compatibleIds) => {
          const day = confirmDay;
          setConfirmDay(null);
          if (day && compatibleIds.includes(id)) {
            addRecipeToDay(day, id);
            setNotice(`已排入${shortDayLabels[day]}`);
          }
        }}
      />
    </div>
  );
}

export function RecipeIngredientsPanel({
  id,
  title,
  baseServings,
  tools,
  ingredients,
}: {
  id: string;
  title: string;
  baseServings: number;
  tools: readonly string[];
  ingredients: readonly Ingredient[];
}) {
  const {
    state: { equipment },
    setServingsScale,
  } = useKitchen();

  const activeServings = equipment.servingsScale || baseServings;
  const scaleFactor = activeServings / Math.max(1, baseServings);

  return (
    <>
      <div className="recipe-servings-bar">
        <span>按人数实时换算：</span>
        <div className="pill-options">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              className={activeServings === n ? "active" : ""}
              onClick={() => setServingsScale(n)}
            >
              {n} 人份
            </button>
          ))}
        </div>
      </div>

      {ingredients.some(({ amount }) => /茶匙|汤匙/.test(amount)) && (
        <p className="unit-legend-note">标准量勺：1 茶匙 = 5 mL · 1 汤匙 = 15 mL（已同步专注模式与购物清单）</p>
      )}

      <dl className="ingredient-list">
        {ingredients.map(({ name, amount }) => {
          const scaled = scaleAmount(amount, scaleFactor);
          const hint = explainIngredientUnit(name, scaled);
          return (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                <span>{scaled}</span>
                {hint && <small className="ingredient-unit-hint">{hint}</small>}
              </dd>
            </div>
          );
        })}
      </dl>

      <RecipeShoppingButton id={id} title={title} tools={tools} ingredients={ingredients} />
    </>
  );
}

export function RecipeShoppingButton({
  id,
  title,
  tools = [],
  ingredients,
}: {
  id: string;
  title?: string;
  tools?: readonly string[];
  ingredients: readonly Ingredient[];
}) {
  const {
    state: { equipment },
    addIngredients,
    ready,
  } = useKitchen();
  const [status, setStatus] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  function performAdd() {
    const added = addIngredients(id, ingredients);
    if (added !== null) setStatus(added ? `已加入 ${added} 项食材。` : "这些食材已在清单中。");
  }

  return (
    <div className="shopping-add">
      <button
        type="button"
        className="button outline"
        disabled={!ready}
        onClick={() => {
          const check = evaluateRecipeEquipment({ id, title: title ?? id, tools }, equipment);
          if (!equipment.configured || !check.compatible) {
            setConfirmOpen(true);
            return;
          }
          performAdd();
        }}
      >
        <Icon name="bag" size={17} />
        加入购物清单
      </button>
      <div className="inline-status" role="status">
        {status && (
          <>
            {status}{" "}
            <Link className="text-link" href="/shopping">
              查看清单
            </Link>
          </>
        )}
      </div>
      <EquipmentConfirmModal
        open={confirmOpen}
        actionTitle="加入购物清单前，先确认你的锅具与工具"
        dishes={[{ id, title: title ?? id, tools }]}
        onClose={() => setConfirmOpen(false)}
        onConfirm={(compatibleIds) => {
          setConfirmOpen(false);
          if (compatibleIds.includes(id)) {
            performAdd();
          }
        }}
      />
    </div>
  );
}

export function Prerequisites({ skills }: { skills: readonly { id: string; title: string }[] }) {
  const {
    state: { progress },
  } = useKitchen();
  if (!skills.length) return <p className="muted">可以直接开始第一关。</p>;
  return (
    <ul className="prerequisites">
      {skills.map(({ id, title }) => (
        <li key={id}>
          <Link href={`/skills/${id}`}>
            <Icon name={progress.completedSkillIds.includes(id) ? "circleCheck" : "map"} size={17} />
            {title}
            <Icon name="chevron" size={15} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
