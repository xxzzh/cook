"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { KitchenEquipmentBar } from "@/components/kitchen-equipment";
import { EmptyState } from "@/components/page-ui";
import { aisleOrder, mergeShoppingItems, scaleAmount, type SupermarketAisle } from "@/lib/shopping-merge";
import { useKitchen } from "@/lib/storage";
import type { ShoppingItem } from "@/lib/types";
import { explainIngredientUnit } from "@/lib/units";

export function ShoppingList({ titles }: { titles: Record<string, string> }) {
  const {
    state: { shopping, customRecipes, equipment },
    ready,
    toggleItem,
    toggleItemsBatch,
    removeItem,
    removeItemsBatch,
    clearChecked,
    addCustomItem,
    setServingsScale,
  } = useKitchen();

  const [viewMode, setViewMode] = useState<"merged" | "byRecipe">("merged");
  const [status, setStatus] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemAmount, setItemAmount] = useState("");

  const scaleFactor = (equipment.servingsScale || 2) / 2;

  const allTitles = useMemo(() => {
    const map: Record<string, string> = { ...titles };
    for (const r of customRecipes) {
      map[r.id] = `${r.title}（私房菜）`;
    }
    return map;
  }, [titles, customRecipes]);

  const checked = shopping.filter((item) => item.checked).length;

  const byRecipeGroups = useMemo(() => {
    const groups = new Map<string, ShoppingItem[]>();
    for (const item of shopping) {
      const key = item.sourceRecipeId ?? "";
      const group = groups.get(key) ?? [];
      group.push(item);
      groups.set(key, group);
    }
    return [...groups];
  }, [shopping]);

  const mergedByAisle = useMemo(() => {
    const merged = mergeShoppingItems(shopping, scaleFactor);
    const aisleMap = new Map<SupermarketAisle, typeof merged>();
    for (const aisle of aisleOrder) {
      const list = merged.filter((m) => m.aisle === aisle);
      if (list.length > 0) aisleMap.set(aisle, list);
    }
    return { totalUnique: merged.length, groups: [...aisleMap] };
  }, [shopping, scaleFactor]);

  function handleCustomAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!itemName.trim()) return;
    if (addCustomItem(itemName, itemAmount)) {
      setStatus(`已添加「${itemName.trim()}」到清单。`);
      setItemName("");
      setItemAmount("");
    }
  }

  return (
    <div className="detail-stack">
      <KitchenEquipmentBar title="买菜前核对我的锅具与工具" />

      <section className="panel shopping-scale-bar" aria-label="按用餐人数自动缩放采购克重">
        <div>
          <strong>按用餐人数自动换算采购分量</strong>
          <small className="muted">
            默认菜谱按 2 人份计算，切换人数后下方清单克重、个数与勺量会实时等比缩放。
          </small>
        </div>
        <div className="pill-options">
          {[1, 2, 3, 4].map((num) => (
            <button
              key={num}
              type="button"
              className={equipment.servingsScale === num ? "active" : ""}
              onClick={() => setServingsScale(num)}
            >
              {num} 人份{num === 2 ? "（标准）" : ""}
            </button>
          ))}
        </div>
      </section>

      <section className="panel" aria-label="快捷添加自定义食材">
        <form className="custom-shopping-form" onSubmit={handleCustomAdd}>
          <input
            type="text"
            placeholder="临时补充食材（如：小葱、鸡蛋、生姜）"
            value={itemName}
            onChange={(event) => setItemName(event.target.value)}
            aria-label="食材名称"
          />
          <input
            type="text"
            placeholder="用量（如：1 把 / 6 个）"
            value={itemAmount}
            onChange={(event) => setItemAmount(event.target.value)}
            aria-label="食材用量"
          />
          <button type="submit" className="button dark" disabled={!ready || !itemName.trim()}>
            <Icon name="plus" size={15} /> 添加
          </button>
        </form>
      </section>

      <section className="panel" aria-labelledby="list-title">
        <div className="shopping-head">
          <h2 className="panel-title" id="list-title">
            <Icon name="bag" size={19} />
            采购清单{" "}
            <span className="muted">
              ({checked}/{shopping.length}
              {viewMode === "merged" && shopping.length > mergedByAisle.totalUnique
                ? ` · 已合并为 ${mergedByAisle.totalUnique} 种`
                : ""}
              )
            </span>
          </h2>

          <div className="row-actions">
            {shopping.length > 0 && (
              <div className="segmented shopping-mode-toggle" role="tablist" aria-label="清单视图切换">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "merged"}
                  className={viewMode === "merged" ? "selected" : ""}
                  onClick={() => setViewMode("merged")}
                >
                  按超市分区合并
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "byRecipe"}
                  className={viewMode === "byRecipe" ? "selected" : ""}
                  onClick={() => setViewMode("byRecipe")}
                >
                  按菜谱分组
                </button>
              </div>
            )}
            {shopping.length > 0 && (
              <button
                className="button outline small"
                type="button"
                disabled={!checked}
                onClick={() => {
                  if (clearChecked()) setStatus("已移除勾选的项目。");
                }}
              >
                移除已购
              </button>
            )}
          </div>
        </div>

        {!ready ? (
          <p className="muted">正在读取购物清单…</p>
        ) : shopping.length === 0 ? (
          <EmptyState
            icon="bag"
            title="购物清单还空着"
            description="去「一周菜单」一键导入整周食材，或打开任意菜谱加入采购清单。"
            href="/planner"
            action="去排一周菜单"
          />
        ) : viewMode === "merged" ? (
          mergedByAisle.groups.map(([aisle, items]) => (
            <section className="shopping-group" key={aisle}>
              <h3 className="aisle-heading">
                <span>{aisle}</span>
                <small>{items.length} 种</small>
              </h3>
              <ul>
                {items.map((item) => {
                  const unitHint = explainIngredientUnit(item.name, item.displayAmount);
                  const sources = item.sourceRecipeIds
                    .map((id) => allTitles[id])
                    .filter(Boolean);
                  return (
                    <li key={item.key} className={`shopping-row${item.allChecked ? " checked" : ""}`}>
                      <label>
                        <input
                          type="checkbox"
                          checked={item.allChecked}
                          onChange={() => toggleItemsBatch(item.itemIds, !item.allChecked)}
                        />
                        <span className="shopping-item-main">
                          <strong>{item.name}</strong>
                          {sources.length > 0 && (
                            <em className="shopping-sources">用于：{sources.join("、")}</em>
                          )}
                        </span>
                        <small className="shopping-amount-col">
                          {item.displayAmount}
                          {unitHint && <em>{unitHint}</em>}
                        </small>
                      </label>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={`移除${item.name}`}
                        onClick={() => {
                          if (removeItemsBatch(item.itemIds)) setStatus(`已移除${item.name}。`);
                        }}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        ) : (
          byRecipeGroups.map(([key, group]) => (
            <section className="shopping-group" key={key}>
              <h3>
                {titles[key] ? (
                  <Link className="text-link" href={`/recipes/${key}`}>
                    {titles[key]}
                  </Link>
                ) : allTitles[key] ? (
                  <Link className="text-link" href="/my-recipes">
                    {allTitles[key]}
                  </Link>
                ) : (
                  "手动添加的食材"
                )}
              </h3>
              <ul>
                {group.map((item) => {
                  const scaled = scaleAmount(item.amount, scaleFactor);
                  return (
                    <li key={item.id} className={`shopping-row${item.checked ? " checked" : ""}`}>
                      <label>
                        <input type="checkbox" checked={item.checked} onChange={() => toggleItem(item.id)} />
                        <span>{item.name}</span>
                        <small>{scaled}</small>
                      </label>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={`移除${item.name}`}
                        onClick={() => {
                          if (removeItem(item.id)) setStatus(`已移除${item.name}。`);
                        }}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
        <p className="inline-status" role="status">
          {status}
        </p>
      </section>
    </div>
  );
}
