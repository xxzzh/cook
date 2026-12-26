"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState, type FormEvent } from "react";
import { CookModeTrigger } from "@/components/cook-mode";
import { Icon } from "@/components/icon";
import { EmptyState } from "@/components/page-ui";
import { SyncShareModal } from "@/components/sync-share-modal";
import type { GuideStep } from "@/data/recipe-guides";
import { decodeCustomRecipeShare, encodeCustomRecipeShare } from "@/lib/share-sync";
import { useKitchen } from "@/lib/storage";
import type { CustomRecipe, CustomRecipeStep, Ingredient } from "@/lib/types";
import { explainIngredientUnit, splitStepWithUnitHints } from "@/lib/units";

const tagOptions = ["家常私房", "快手减脂", "西式简餐", "日式温暖", "汤羹主食"] as const;

type DraftState = {
  id?: string;
  title: string;
  tag: string;
  timeMinutes: number;
  servings: number;
  notes: string;
  ingredients: Ingredient[];
  steps: { phase: string; text: string; successSignal: string; timerMinutes: string }[];
};

function emptyDraft(): DraftState {
  return {
    title: "",
    tag: tagOptions[0],
    timeMinutes: 15,
    servings: 2,
    notes: "",
    ingredients: [
      { name: "", amount: "" },
      { name: "", amount: "" },
    ],
    steps: [
      { phase: "备料与处理", text: "", successSignal: "", timerMinutes: "" },
      { phase: "下锅烹调", text: "", successSignal: "", timerMinutes: "" },
    ],
  };
}

function toGuideSteps(steps: readonly CustomRecipeStep[]): GuideStep[] {
  return steps.map((step, idx) => ({
    phase: step.phase || `第 ${idx + 1} 步`,
    text: step.text,
    successSignal: step.successSignal || "状态达到预期即可进入下一步。",
    timerSeconds: step.timerSeconds,
    isKeyStep: idx === Math.floor(steps.length / 2),
  }));
}

function CustomRecipesStudioInner() {
  const searchParams = useSearchParams();
  const shareToken = searchParams.get("share") ?? "";

  const {
    state: { customRecipes },
    ready,
    saveCustomRecipe,
    deleteCustomRecipe,
    addIngredients,
  } = useKitchen();

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<DraftState>(emptyDraft);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [shopNotice, setShopNotice] = useState<Record<string, string>>({});
  const [sharingRecipe, setSharingRecipe] = useState<CustomRecipe | null>(null);
  const [dismissedShare, setDismissedShare] = useState(false);

  const incomingRecipe = useMemo(
    () => (shareToken && !dismissedShare ? decodeCustomRecipeShare(shareToken) : null),
    [shareToken, dismissedShare],
  );

  const shareUrl = useMemo(() => {
    if (!sharingRecipe || typeof window === "undefined") return "";
    const token = encodeCustomRecipeShare({
      title: sharingRecipe.title,
      tag: sharingRecipe.tag,
      timeMinutes: sharingRecipe.timeMinutes,
      servings: sharingRecipe.servings,
      notes: sharingRecipe.notes,
      ingredients: sharingRecipe.ingredients,
      steps: sharingRecipe.steps,
    });
    return `${window.location.origin}${window.location.pathname}?share=${token}`;
  }, [sharingRecipe]);

  function openNew() {
    setDraft(emptyDraft());
    setError("");
    setEditing(true);
  }

  function openEdit(recipe: CustomRecipe) {
    setDraft({
      id: recipe.id,
      title: recipe.title,
      tag: recipe.tag,
      timeMinutes: recipe.timeMinutes,
      servings: recipe.servings,
      notes: recipe.notes,
      ingredients: recipe.ingredients.length ? recipe.ingredients.map((i) => ({ ...i })) : [{ name: "", amount: "" }],
      steps: recipe.steps.length
        ? recipe.steps.map((s) => ({
            phase: s.phase,
            text: s.text,
            successSignal: s.successSignal,
            timerMinutes: s.timerSeconds ? String(Math.round((s.timerSeconds / 60) * 10) / 10) : "",
          }))
        : [{ phase: "第 1 步", text: "", successSignal: "", timerMinutes: "" }],
    });
    setError("");
    setEditing(true);
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    const title = draft.title.trim();
    const ingredients = draft.ingredients
      .map((i) => ({ name: i.name.trim(), amount: i.amount.trim() || "适量" }))
      .filter((i) => i.name);
    const steps: CustomRecipeStep[] = draft.steps
      .map((s, idx) => {
        const mins = Number(s.timerMinutes);
        return {
          phase: s.phase.trim() || `第 ${idx + 1} 步`,
          text: s.text.trim(),
          successSignal: s.successSignal.trim() || "观察色泽和香气达到预期。",
          timerSeconds: Number.isFinite(mins) && mins > 0 ? Math.round(mins * 60) : undefined,
        };
      })
      .filter((s) => s.text);

    if (!title) {
      setError("请先填写菜谱名称。");
      return;
    }
    if (ingredients.length === 0) {
      setError("请至少填写 1 项食材。");
      return;
    }
    if (steps.length === 0) {
      setError("请至少填写 1 个做法步骤。");
      return;
    }

    if (
      saveCustomRecipe({
        id: draft.id,
        title,
        tag: draft.tag,
        timeMinutes: Math.max(1, Math.min(240, Number(draft.timeMinutes) || 15)),
        servings: Math.max(1, Math.min(12, Number(draft.servings) || 2)),
        notes: draft.notes.trim(),
        ingredients,
        steps,
      })
    ) {
      setEditing(false);
      setError("");
      setStatus(draft.id ? `已更新私房菜「${title}」。` : `已保存私房菜「${title}」，可直接开启专注做菜模式！`);
    }
  }

  return (
    <div className="custom-recipes-page detail-stack">
      {incomingRecipe && (
        <section className="panel share-import-banner" role="region" aria-label="收到分享的私房菜谱">
          <div>
            <span className="eyebrow">INCOMING PERSONAL RECIPE</span>
            <h3>
              收到分享的私房菜「{incomingRecipe.title}」（{incomingRecipe.ingredients.length} 项食材 ·{" "}
              {incomingRecipe.steps.length} 步）
            </h3>
            <p className="muted">点击即可一键保存到你的私房菜谱本，立刻支持专注模式与买菜清单。</p>
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="button dark"
              disabled={!ready}
              onClick={() => {
                if (saveCustomRecipe(incomingRecipe)) {
                  setDismissedShare(true);
                  setStatus(`已导入私房菜「${incomingRecipe.title}」到你的菜谱本！`);
                }
              }}
            >
              <Icon name="check" size={15} /> 1 秒存入我的私房菜
            </button>
            <button type="button" className="button outline" onClick={() => setDismissedShare(true)}>
              忽略
            </button>
          </div>
        </section>
      )}

      <div className="panel custom-recipes-bar">
        <div>
          <span className="eyebrow">PERSONAL RECIPE BOOK</span>
          <h2>
            已收录 <strong>{customRecipes.length}</strong> 道私房菜谱
          </h2>
          <p className="muted">
            记录你改良的拿手菜或家里人的配方，同样支持全屏「灶台专注做菜模式」、一键加购清单、加入一周菜单与 JSON 备份导出。
          </p>
        </div>
        <button type="button" className="button dark" disabled={!ready} onClick={openNew}>
          <Icon name="plus" size={16} /> 新建一道私房菜
        </button>
      </div>

      {status && (
        <p className="inline-status" role="status">
          {status}
        </p>
      )}

      {editing && (
        <section className="panel custom-editor" aria-label="编辑私房菜谱">
          <div className="section-top">
            <h3>{draft.id ? "编辑私房菜谱" : "新建私房菜谱"}</h3>
            <button type="button" className="icon-btn" aria-label="取消编辑" onClick={() => setEditing(false)}>
              <Icon name="close" size={18} />
            </button>
          </div>

          <form className="review-form" onSubmit={handleSave} style={{ marginTop: 14 }}>
            <div className="custom-editor-meta">
              <div className="field">
                <label htmlFor="cr-title">菜谱名称</label>
                <input
                  id="cr-title"
                  type="text"
                  placeholder="例如：妈妈牌可乐鸡翅"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="cr-tag">分类标签</label>
                <select
                  id="cr-tag"
                  value={draft.tag}
                  onChange={(e) => setDraft({ ...draft, tag: e.target.value })}
                >
                  {tagOptions.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="cr-time">耗时（分钟）</label>
                <input
                  id="cr-time"
                  type="number"
                  min={1}
                  max={240}
                  value={draft.timeMinutes}
                  onChange={(e) => setDraft({ ...draft, timeMinutes: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label htmlFor="cr-servings">份量（人份）</label>
                <input
                  id="cr-servings"
                  type="number"
                  min={1}
                  max={12}
                  value={draft.servings}
                  onChange={(e) => setDraft({ ...draft, servings: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="field">
              <label>食材清单</label>
              <div className="dynamic-rows">
                {draft.ingredients.map((item, idx) => (
                  <div key={idx} className="dynamic-ing-row">
                    <input
                      type="text"
                      placeholder="食材名（如：鸡翅中）"
                      value={item.name}
                      onChange={(e) => {
                        const next = [...draft.ingredients];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setDraft({ ...draft, ingredients: next });
                      }}
                    />
                    <input
                      type="text"
                      placeholder="用量（如：8 个 / 2 茶匙）"
                      value={item.amount}
                      onChange={(e) => {
                        const next = [...draft.ingredients];
                        next[idx] = { ...next[idx], amount: e.target.value };
                        setDraft({ ...draft, ingredients: next });
                      }}
                    />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="移除该食材"
                      disabled={draft.ingredients.length <= 1}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          ingredients: draft.ingredients.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="button outline small"
                  onClick={() =>
                    setDraft({ ...draft, ingredients: [...draft.ingredients, { name: "", amount: "" }] })
                  }
                >
                  <Icon name="plus" size={14} /> 添加一行食材
                </button>
              </div>
            </div>

            <div className="field">
              <label>分步做法（填分钟数即可自动生成专注模式倒计时）</label>
              <div className="dynamic-rows">
                {draft.steps.map((step, idx) => (
                  <div key={idx} className="dynamic-step-card">
                    <div className="dynamic-step-top">
                      <input
                        type="text"
                        placeholder={`第 ${idx + 1} 步小标题`}
                        value={step.phase}
                        onChange={(e) => {
                          const next = [...draft.steps];
                          next[idx] = { ...next[idx], phase: e.target.value };
                          setDraft({ ...draft, steps: next });
                        }}
                      />
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={120}
                        placeholder="计时(分,可选)"
                        value={step.timerMinutes}
                        onChange={(e) => {
                          const next = [...draft.steps];
                          next[idx] = { ...next[idx], timerMinutes: e.target.value };
                          setDraft({ ...draft, steps: next });
                        }}
                      />
                      <button
                        type="button"
                        className="icon-button"
                        aria-label="移除该步骤"
                        disabled={draft.steps.length <= 1}
                        onClick={() =>
                          setDraft({ ...draft, steps: draft.steps.filter((_, i) => i !== idx) })
                        }
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                    <textarea
                      placeholder="详细操作描述（支持写茶匙/汤匙，保存后会自动附带 g/mL 换算）"
                      value={step.text}
                      onChange={(e) => {
                        const next = [...draft.steps];
                        next[idx] = { ...next[idx], text: e.target.value };
                        setDraft({ ...draft, steps: next });
                      }}
                    />
                    <input
                      type="text"
                      placeholder="观察信号（可选，如：两面浅金、汤汁收浓）"
                      value={step.successSignal}
                      onChange={(e) => {
                        const next = [...draft.steps];
                        next[idx] = { ...next[idx], successSignal: e.target.value };
                        setDraft({ ...draft, steps: next });
                      }}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  className="button outline small"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      steps: [
                        ...draft.steps,
                        { phase: `第 ${draft.steps.length + 1} 步`, text: "", successSignal: "", timerMinutes: "" },
                      ],
                    })
                  }
                >
                  <Icon name="plus" size={14} /> 添加下一步
                </button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="cr-notes">私人秘诀 / 口味备注（可选）</label>
              <textarea
                id="cr-notes"
                placeholder="例如：家里喜欢微甜可以多加半茶匙糖，收汁前记得转小火。"
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              />
            </div>

            {error && <p className="field-error">{error}</p>}

            <div className="row-actions">
              <button type="submit" className="button dark">
                <Icon name="check" size={16} /> 保存私房菜谱
              </button>
              <button type="button" className="button outline" onClick={() => setEditing(false)}>
                取消
              </button>
            </div>
          </form>
        </section>
      )}

      {!ready ? (
        <p className="panel muted">正在读取私房菜谱本…</p>
      ) : customRecipes.length === 0 && !editing ? (
        <div className="panel">
          <EmptyState
            icon="journal"
            title="还没有记录自己的私房菜"
            description="把家里常做的拿手菜或自己微调成功的好配方存进来，同样可以开启全屏灶台专注模式和一键买菜。"
          />
        </div>
      ) : (
        <div className="custom-recipe-list">
          {customRecipes.map((recipe) => {
            const guideSteps = toGuideSteps(recipe.steps);
            return (
              <article key={recipe.id} className="panel custom-recipe-card">
                <div className="custom-recipe-head">
                  <div>
                    <span className="pill">{recipe.tag}</span>
                    <h3>{recipe.title}</h3>
                    <div className="recipe-meta">
                      <span>
                        <Icon name="clock" size={15} /> {recipe.timeMinutes} 分钟
                      </span>
                      <span>
                        <Icon name="utensils" size={15} /> {recipe.servings} 人份
                      </span>
                      <span>
                        <Icon name="layers" size={15} /> {recipe.steps.length} 步
                      </span>
                    </div>
                  </div>

                  <div className="row-actions">
                    <CookModeTrigger
                      recipeId={recipe.id}
                      title={recipe.title}
                      ingredients={recipe.ingredients}
                      steps={guideSteps}
                      variant="subtle"
                    />
                    <button
                      type="button"
                      className="button outline small"
                      onClick={() => {
                        const added = addIngredients(recipe.id, recipe.ingredients);
                        if (added !== null) {
                          setShopNotice((prev) => ({
                            ...prev,
                            [recipe.id]: added ? `已加 ${added} 项食材` : "已在购物清单中",
                          }));
                        }
                      }}
                    >
                      <Icon name="bag" size={14} /> {shopNotice[recipe.id] ?? "加入购物清单"}
                    </button>
                    <button
                      type="button"
                      className="button outline small"
                      onClick={() => setSharingRecipe(recipe)}
                    >
                      <Icon name="share" size={14} /> 扫码分享
                    </button>
                    <button type="button" className="button outline small" onClick={() => openEdit(recipe)}>
                      编辑
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`删除私房菜 ${recipe.title}`}
                      onClick={() => {
                        if (deleteCustomRecipe(recipe.id)) setStatus(`已删除私房菜「${recipe.title}」。`);
                      }}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>

                <div className="custom-recipe-body">
                  <div>
                    <h4>食材</h4>
                    <dl className="ingredient-list">
                      {recipe.ingredients.map((ing, idx) => {
                        const hint = explainIngredientUnit(ing.name, ing.amount);
                        return (
                          <div key={`${ing.name}-${idx}`}>
                            <dt>{ing.name}</dt>
                            <dd>
                              <span>{ing.amount}</span>
                              {hint && <small className="ingredient-unit-hint">{hint}</small>}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                  <div>
                    <h4>做法步骤</h4>
                    <ol className="drill-list">
                      {recipe.steps.map((step, idx) => {
                        const segments = splitStepWithUnitHints(step.text);
                        return (
                          <li key={idx}>
                            <span>{idx + 1}</span>
                            <div>
                              <strong>{step.phase}</strong>
                              <p>
                                {segments.map((seg, si) =>
                                  seg.unitHint ? (
                                    <span key={si} className="unit-annotated">
                                      {seg.text}
                                      <span className="unit-inline-hint">（{seg.unitHint}）</span>
                                    </span>
                                  ) : (
                                    <span key={si}>{seg.text}</span>
                                  ),
                                )}
                              </p>
                              {step.successSignal && <small className="muted">观察信号：{step.successSignal}</small>}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>

                {recipe.notes && (
                  <p className="custom-recipe-notes">
                    <strong>私房秘诀：</strong>
                    {recipe.notes}
                  </p>
                )}

                {shopNotice[recipe.id] && (
                  <div style={{ marginTop: 8 }}>
                    <Link href="/shopping" className="text-link">
                      去购物清单查看 <Icon name="arrow" size={14} />
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <SyncShareModal
        open={sharingRecipe !== null}
        title={sharingRecipe ? `分享私房菜「${sharingRecipe.title}」` : "分享私房菜"}
        subtitle="朋友扫码或点开链接即可 1 秒导入这道配方到自己的手机，无需登录注册。"
        shareUrl={shareUrl}
        onClose={() => setSharingRecipe(null)}
      />
    </div>
  );
}

export function CustomRecipesStudio() {
  return (
    <Suspense fallback={<div className="panel muted">正在加载私房菜谱本…</div>}>
      <CustomRecipesStudioInner />
    </Suspense>
  );
}
