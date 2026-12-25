"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { EquipmentConfirmModal } from "@/components/kitchen-equipment";
import { evaluateRecipeEquipment, summarizeEquipment } from "@/lib/equipment";
import { useKitchen } from "@/lib/storage";
import type { Ingredient } from "@/lib/types";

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
  perServingKcal,
  perServingProteinG,
}: {
  id: string;
  title: string;
  tools: readonly string[];
  perServingKcal: number;
  perServingProteinG: number;
}) {
  const {
    state: { equipment },
  } = useKitchen();
  const [modalOpen, setModalOpen] = useState(false);

  const check = evaluateRecipeEquipment({ id, title, tools }, equipment);

  return (
    <div className={`recipe-equip-banner${check.compatible ? "" : " warn"}`}>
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
