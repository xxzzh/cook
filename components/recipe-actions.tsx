"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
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

export function RecipeShoppingButton({ id, ingredients }: { id: string; ingredients: readonly Ingredient[] }) {
  const { addIngredients, ready } = useKitchen();
  const [status, setStatus] = useState("");
  return (
    <div className="shopping-add">
      <button
        type="button"
        className="button outline"
        disabled={!ready}
        onClick={() => {
          const added = addIngredients(id, ingredients);
          if (added !== null) setStatus(added ? `已加入 ${added} 项食材。` : "这些食材已在清单中。");
        }}
      >
        <Icon name="bag" size={17} />
        加入购物清单
      </button>
      <div className="inline-status" role="status">
        {status && (
          <>
            {status}
            <Link className="text-link" href="/shopping">
              查看清单
            </Link>
          </>
        )}
      </div>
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
