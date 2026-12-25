"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { KitchenEquipmentBar } from "@/components/kitchen-equipment";
import { EmptyState } from "@/components/page-ui";
import { isCoreIngredient } from "@/lib/fridge";
import {
  aisleOrder,
  formatShoppingChecklistText,
  mergeShoppingItems,
  scaleAmount,
  type SupermarketAisle,
} from "@/lib/shopping-merge";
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
  const [hideStaples, setHideStaples] = useState(true);
  const [showBasket, setShowBasket] = useState(false);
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
      if (hideStaples && !isCoreIngredient(item.name)) continue;
      const key = item.sourceRecipeId ?? "";
      const group = groups.get(key) ?? [];
      group.push(item);
      groups.set(key, group);
    }
    return [...groups];
  }, [shopping, hideStaples]);

  const mergedData = useMemo(() => {
    const allMerged = mergeShoppingItems(shopping, scaleFactor);
    const staplesCount = allMerged.filter((m) => !isCoreIngredient(m.name)).length;
    const visible = hideStaples ? allMerged.filter((m) => isCoreIngredient(m.name)) : allMerged;
    const pending = visible.filter((m) => !m.allChecked);
    const done = visible.filter((m) => m.allChecked);

    const aisleMap = new Map<SupermarketAisle, typeof pending>();
    for (const aisle of aisleOrder) {
      const list = pending.filter((m) => m.aisle === aisle);
      if (list.length > 0) aisleMap.set(aisle, list);
    }
    return {
      allMerged,
      visible,
      pending,
      done,
      staplesCount,
      pendingGroups: [...aisleMap],
    };
  }, [shopping, scaleFactor, hideStaples]);

  function handleCustomAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!itemName.trim()) return;
    if (addCustomItem(itemName, itemAmount)) {
      setStatus(`已添加「${itemName.trim()}」到清单。`);
      setItemName("");
      setItemAmount("");
    }
  }

  async function handleCopyChecklist() {
    const text = formatShoppingChecklistText(mergedData.visible, equipment.servingsScale || 2);
    if (!text) {
      setStatus("当前没有待购食材可复制。");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus("已复制超市分区买菜清单，直接去微信粘贴发给家人或记事本即可！");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      setStatus("已复制买菜清单，可直接粘贴发送！");
    }
  }

  return (
    <div className="detail-stack">
      <KitchenEquipmentBar title="买菜前核对我的锅具与工具" />

      <section className="panel shopping-scale-bar" aria-label="按用餐人数自动缩放采购克重">
        <div>
          <strong>按用餐人数自动换算采购分量</strong>
          <small className="muted">
            与菜谱详情、专注模式全局同步；切换人数后克重、个数与勺量实时等比缩放。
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
            待购食材{" "}
            <span className="muted">
              ({mergedData.pending.length} 种待买
              {mergedData.done.length > 0 ? ` · ${mergedData.done.length} 种已进菜篮` : ""})
            </span>
          </h2>

          <div className="row-actions">
            {shopping.length > 0 && (
              <button
                type="button"
                className="button dark small"
                disabled={mergedData.pending.length === 0}
                onClick={() => void handleCopyChecklist()}
              >
                <Icon name="share" size={14} /> 复制清单发微信
              </button>
            )}
            {shopping.length > 0 && (
              <div className="segmented shopping-mode-toggle" role="tablist" aria-label="清单视图切换">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "merged"}
                  className={viewMode === "merged" ? "selected" : ""}
                  onClick={() => setViewMode("merged")}
                >
                  超市分区合并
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
                  if (clearChecked()) setStatus("已清空菜篮中已购项目。");
                }}
              >
                清空已购
              </button>
            )}
          </div>
        </div>

        {shopping.length > 0 && mergedData.staplesCount > 0 && (
          <div className="shopping-staples-bar">
            <label className="checkbox-pill">
              <input
                type="checkbox"
                checked={hideStaples}
                onChange={(e) => setHideStaples(e.target.checked)}
              />
              <span>
                自动跳过家里常备油盐水（{hideStaples ? `已隐藏 ${mergedData.staplesCount} 项，超市逛起来更清爽` : `当前显示全部含常备调料`}）
              </span>
            </label>
          </div>
        )}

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
          <>
            {mergedData.pendingGroups.length === 0 ? (
              <div className="shopping-all-done">
                <Icon name="circleCheck" size={24} />
                <div>
                  <strong>需要买的生鲜主料都齐啦！</strong>
                  <p className="muted">
                    {mergedData.done.length > 0
                      ? `共有 ${mergedData.done.length} 种已放进下方「已进菜篮」，随时可以回家开火。`
                      : "当前剩余的都是家里常备油盐水，取消上方勾选即可核对。"}
                  </p>
                </div>
              </div>
            ) : (
              mergedData.pendingGroups.map(([aisle, items]) => (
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
                        <li key={item.key} className="shopping-row">
                          <label>
                            <input
                              type="checkbox"
                              checked={false}
                              onChange={() => toggleItemsBatch(item.itemIds, true)}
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
            )}

            {/* Collapsible "In Cart" sunken checked section */}
            {mergedData.done.length > 0 && (
              <div className="shopping-basket-section">
                <button
                  type="button"
                  className="shopping-basket-toggle"
                  aria-expanded={showBasket}
                  onClick={() => setShowBasket((v) => !v)}
                >
                  <span>
                    <Icon name="circleCheck" size={16} /> 已放进菜篮（{mergedData.done.length} 种）
                  </span>
                  <Icon name="chevron" size={15} className={showBasket ? "rotated" : ""} />
                </button>
                {showBasket && (
                  <ul className="shopping-basket-list">
                    {mergedData.done.map((item) => (
                      <li key={item.key} className="shopping-row checked">
                        <label>
                          <input
                            type="checkbox"
                            checked={true}
                            onChange={() => toggleItemsBatch(item.itemIds, false)}
                          />
                          <span className="shopping-item-main">
                            <strong>{item.name}</strong>
                          </span>
                          <small className="shopping-amount-col">{item.displayAmount}</small>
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
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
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
