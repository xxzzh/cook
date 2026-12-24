"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { EmptyState } from "@/components/page-ui";
import { useKitchen } from "@/lib/storage";
import type { ShoppingItem } from "@/lib/types";

export function ShoppingList({ titles }: { titles: Record<string, string> }) {
  const {
    state: { shopping },
    ready,
    toggleItem,
    removeItem,
    clearChecked,
    addCustomItem,
  } = useKitchen();

  const [status, setStatus] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemAmount, setItemAmount] = useState("");

  const checked = shopping.filter((item) => item.checked).length;
  const groups = new Map<string, ShoppingItem[]>();

  for (const item of shopping) {
    const key = item.sourceRecipeId ?? "";
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }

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
            采购项目 <span className="muted">({checked}/{shopping.length})</span>
          </h2>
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
        {!ready ? (
          <p className="muted">正在读取购物清单…</p>
        ) : shopping.length === 0 ? (
          <EmptyState
            icon="bag"
            title="购物清单还空着"
            description="打开任意练习菜谱一键导入食材，或直接在上方手动补充。"
            href="/choose"
            action="去选今晚的菜"
          />
        ) : (
          [...groups].map(([key, group]) => (
            <section className="shopping-group" key={key}>
              <h3>
                {titles[key] ? (
                  <Link className="text-link" href={`/recipes/${key}`}>
                    {titles[key]}
                  </Link>
                ) : (
                  "手动添加的食材"
                )}
              </h3>
              <ul>
                {group.map((item) => (
                  <li key={item.id} className={`shopping-row${item.checked ? " checked" : ""}`}>
                    <label>
                      <input type="checkbox" checked={item.checked} onChange={() => toggleItem(item.id)} />
                      <span>{item.name}</span>
                      <small>{item.amount}</small>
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
                ))}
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
