"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { EmptyState, Panel } from "@/components/page-ui";
import { useKitchen } from "@/lib/storage";

type RecipeOption = { id: string; title: string };

const prompts = [
  { name: "whatWentWell", label: "做得好的", placeholder: "例如：菜梗还脆，出锅颜色鲜绿。" },
  { name: "problem", label: "遇到的问题", placeholder: "例如：炒完锅底有两勺水。" },
  { name: "nextAction", label: "下次改进", placeholder: "例如：下锅前再沥水两分钟。" },
] as const;

export function ReviewWorkspace({ recipes }: { recipes: readonly RecipeOption[] }) {
  const selected = useSearchParams().get("recipe");
  const preset = recipes.some(({ id }) => id === selected) ? selected! : "";
  return <ReviewFormAndHistory key={preset} recipes={recipes} preset={preset} />;
}

function ReviewFormAndHistory({ recipes, preset }: { recipes: readonly RecipeOption[]; preset: string }) {
  const { state: { reviews }, ready, saveReview, deleteReview } = useKitchen();
  const [invalid, setInvalid] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const recipeTitles = new Map(recipes.map(({ id, title }) => [id, title]));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (name: string) => String(data.get(name) ?? "").trim();
    const draft = { recipeId: read("recipeId"), whatWentWell: read("whatWentWell"), problem: read("problem"), nextAction: read("nextAction") };
    const missing = Object.entries(draft).filter(([field, value]) => field === "recipeId" ? !recipeTitles.has(value) : !value || value.length > 500).map(([field]) => field);
    setInvalid(missing);
    setStatus("");
    if (missing.length) {
      const control = form.elements.namedItem(missing[0]);
      if (control instanceof HTMLElement) control.focus();
      return;
    }
    if (saveReview(draft)) {
      form.reset();
      setStatus("这次复盘已保存。");
    }
  }

  return <div className="workspace-grid">
    <Panel title="写一条复盘" icon="journal">
      <form className="review-form" onSubmit={submit} noValidate>
        <div className="field"><label htmlFor="recipeId">选择菜谱</label>
          <select id="recipeId" name="recipeId" defaultValue={preset} required aria-invalid={invalid.includes("recipeId")} aria-describedby={invalid.includes("recipeId") ? "recipeId-error" : undefined}>
            <option value="">请选择做过的菜</option>{recipes.map(({ id, title }) => <option value={id} key={id}>{title}</option>)}
          </select>
          {invalid.includes("recipeId") && <p className="field-error" id="recipeId-error">请先选择一道菜谱。</p>}
        </div>
        {prompts.map(({ name, label, placeholder }) => <div className="field" key={name}>
          <label htmlFor={name}>{label}</label><textarea id={name} name={name} placeholder={placeholder} maxLength={500} required aria-invalid={invalid.includes(name)} aria-describedby={invalid.includes(name) ? `${name}-error` : undefined} />
          {invalid.includes(name) && <p className="field-error" id={`${name}-error`}>写一句具体的描述，最多 500 字。</p>}
        </div>)}
        <div><button className="button primary" type="submit" disabled={!ready}><Icon name="check" size={17} />保存复盘</button></div>
      </form>
      <p className="inline-status" role="status">{status}</p>
    </Panel>
    <Panel title="历史记录" icon="clock">
      {!ready ? <p className="muted">正在读取历史记录…</p> : reviews.length === 0 ? <EmptyState icon="journal" title="还没有复盘" description="做过一道菜后，在这里留下一个观察和一个下次想改的动作。" /> : <ul className="review-list">
        {reviews.map((review) => <li className="review-entry" key={review.id}>
          <div className="review-entry-head">
            <div><h3>{recipeTitles.get(review.recipeId) ?? "已移除的菜谱"}</h3><time dateTime={review.date}>{new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(review.date))}</time></div>
            {pendingDelete !== review.id && <button type="button" className="icon-button" aria-label={`删除复盘：${recipeTitles.get(review.recipeId) ?? "菜谱"}`} onClick={() => setPendingDelete(review.id)}><Icon name="trash" size={18} /></button>}
          </div>
          <dl>{prompts.map(({ name, label }) => <div key={name}><dt>{label}</dt><dd>{review[name]}</dd></div>)}</dl>
          {pendingDelete === review.id ? <div className="reset-prompt"><p>删除这条复盘？</p><div className="row-actions">
            <button type="button" className="button danger" onClick={() => { if (deleteReview(review.id)) { setPendingDelete(null); setStatus("复盘已删除。"); } }}>确认删除</button>
            <button type="button" className="button secondary" onClick={() => setPendingDelete(null)}>取消</button>
          </div></div> : recipeTitles.has(review.recipeId) && <Link className="subtle-button" href={`/recipes/${review.recipeId}`}>查看菜谱<Icon name="arrow" size={15} /></Link>}
        </li>)}
      </ul>}
    </Panel>
  </div>;
}
