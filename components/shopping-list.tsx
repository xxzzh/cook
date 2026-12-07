"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { EmptyState } from "@/components/page-ui";
import { useKitchen } from "@/lib/storage";
import type { ShoppingItem } from "@/lib/types";

export function ShoppingList({ titles }: { titles: Record<string, string> }) {
  const { state: { shopping }, ready, toggleItem, removeItem, clearChecked } = useKitchen();
  const [status, setStatus] = useState("");
  const checked = shopping.filter((item) => item.checked).length;
  const groups = new Map<string, ShoppingItem[]>();

  for (const item of shopping) {
    const key = item.sourceRecipeId ?? "";
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }

  return <section className="panel" aria-labelledby="list-title">
    <div className="shopping-head">
      <h2 className="panel-title" id="list-title"><Icon name="bag" size={20} />采购项目 <span className="muted">{checked}/{shopping.length}</span></h2>
      {shopping.length > 0 && <button className="button secondary" type="button" disabled={!checked} onClick={() => { if (clearChecked()) setStatus("已移除勾选的项目。"); }}>移除已购</button>}
    </div>
    {!ready ? <p className="muted">正在读取购物清单…</p> : shopping.length === 0 ? <EmptyState icon="bag" title="购物清单还空着" description="打开一道练习菜谱，一键把所需食材加入清单。" href="/#roadmap" action="去看练习菜谱" /> : [...groups].map(([key, group]) => <section className="shopping-group" key={key}>
      <h3>{titles[key] ? <Link className="text-link" href={`/recipes/${key}`}>{titles[key]}</Link> : "其他食材"}</h3>
      <ul>{group.map((item) => <li key={item.id} className={`shopping-row${item.checked ? " checked" : ""}`}>
        <label><input type="checkbox" checked={item.checked} onChange={() => toggleItem(item.id)} /><span>{item.name}</span><small>{item.amount}</small></label>
        <button type="button" className="icon-button" aria-label={`移除${item.name}`} onClick={() => { if (removeItem(item.id)) setStatus(`已移除${item.name}。`); }}><Icon name="trash" size={17} /></button>
      </li>)}</ul>
    </section>)}
    <p className="inline-status" role="status">{status}</p>
  </section>;
}
