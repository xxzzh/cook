"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { tutorialIllustration } from "@/data/tutorials";
import { dayKeys, useKitchen } from "@/lib/storage";
import type { DayKey, Ingredient, WeeklyPlan } from "@/lib/types";

export type PlannerRecipe = {
  id: string;
  title: string;
  categoryTitle: string;
  timeMinutes: number;
  difficulty: string;
  illustration: string;
  ingredients: readonly Ingredient[];
};

const dayLabels: Record<DayKey, { short: string; full: string; sub: string }> = {
  mon: { short: "周一", full: "星期一", sub: "开工快手" },
  tue: { short: "周二", full: "星期二", sub: "营养均衡" },
  wed: { short: "周三", full: "星期三", sub: "周中换口味" },
  thu: { short: "周四", full: "星期四", sub: "清爽少油" },
  fri: { short: "周五", full: "星期五", sub: "轻松收尾" },
  sat: { short: "周六", full: "星期六", sub: "周末硬菜" },
  sun: { short: "周日", full: "星期日", sub: "暖胃慢炖" },
};

const starterTemplates: { id: string; title: string; desc: string; plan: WeeklyPlan }[] = [
  {
    id: "workday-fast",
    title: "打工人 5 天下班快手周",
    desc: "工作日每天 ≤18 分钟，周末加一道慢炖硬菜",
    plan: {
      mon: ["tomato-eggs", "blanched-choy-sum"],
      tue: ["ginger-pork", "miso-tofu-soup"],
      wed: ["tomato-pasta"],
      thu: ["garlic-cabbage", "scallion-braised-tofu"],
      fri: ["oyakodon"],
      sat: ["gongbao-chicken", "seaweed-egg-soup"],
      sun: ["nikujaga"],
    },
  },
  {
    id: "world-mix",
    title: "中 / 西 / 日不重样轻享周",
    desc: "每天换一种菜系，食材复用率高不易浪费",
    plan: {
      mon: ["bok-choy", "pan-fried-tofu"],
      tue: ["lemon-pan-chicken", "lemon-broccoli"],
      wed: ["teriyaki-chicken", "miso-tofu-soup"],
      thu: ["hot-sour-shredded-potatoes", "tomato-tofu-soup"],
      fri: ["pan-seared-cod", "butter-spinach"],
      sat: ["mapo-tofu", "cucumber-salad"],
      sun: ["radish-meatball-soup", "tamagoyaki"],
    },
  },
  {
    id: "beginner-gentle",
    title: "纯小白零失误入门周",
    desc: "全选入门/基础低门槛菜谱，每天稳稳成功",
    plan: {
      mon: ["scallion-egg", "sesame-cabbage"],
      tue: ["tomato-tofu-soup", "bok-choy"],
      wed: ["cheese-omelette", "garden-salad"],
      thu: ["poached-chicken", "blanched-choy-sum"],
      fri: ["scallion-oil-noodles"],
      sat: ["sweet-sour-tofu", "carrot-corn-soup"],
      sun: ["steamed-egg-custard", "mushroom-greens"],
    },
  },
];

export function WeeklyPlanner({ recipes }: { recipes: readonly PlannerRecipe[] }) {
  const {
    state: { weeklyPlan, customRecipes },
    ready,
    addRecipeToDay,
    removeRecipeFromDay,
    setWeeklyPlan,
    clearWeeklyPlan,
    addIngredients,
  } = useKitchen();

  const [pickingDay, setPickingDay] = useState<DayKey | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [status, setStatus] = useState("");

  const builtInMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const customMap = useMemo(() => new Map(customRecipes.map((r) => [r.id, r])), [customRecipes]);

  const allPlannedIds = useMemo(
    () => dayKeys.flatMap((day) => weeklyPlan[day]),
    [weeklyPlan],
  );

  const uniqueRecipeCount = new Set(allPlannedIds).size;

  const pickerOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const builtIns = recipes.map((r) => ({
      id: r.id,
      title: r.title,
      meta: `${r.categoryTitle} · ${r.timeMinutes} 分钟 · ${r.difficulty}`,
      illustration: r.illustration as string | null,
    }));
    const customs = customRecipes.map((r) => ({
      id: r.id,
      title: `${r.title}（私房菜）`,
      meta: `${r.tag} · ${r.timeMinutes} 分钟`,
      illustration: null,
    }));
    const all = [...customs, ...builtIns];
    if (!q) return all;
    return all.filter((item) => `${item.title} ${item.meta}`.toLowerCase().includes(q));
  }, [recipes, customRecipes, searchQuery]);

  function exportWeekToShopping() {
    let addedTotal = 0;
    for (const id of allPlannedIds) {
      const builtIn = builtInMap.get(id);
      if (builtIn) {
        const added = addIngredients(builtIn.id, builtIn.ingredients);
        if (added !== null) addedTotal += added;
        continue;
      }
      const custom = customMap.get(id);
      if (custom) {
        const added = addIngredients(custom.id, custom.ingredients);
        if (added !== null) addedTotal += added;
      }
    }
    setStatus(
      addedTotal > 0
        ? `已把本周 ${allPlannedIds.length} 道菜共 ${addedTotal} 项食材导入购物清单（支持按超市分区自动合并）。`
        : "本周计划的菜谱食材均已在购物清单中。",
    );
  }

  return (
    <div className="planner-page detail-stack">
      <section className="panel planner-toolbar">
        <div className="planner-summary">
          <span className="eyebrow">WEEKLY MEAL PLANNER</span>
          <h2>
            本周已排 <strong>{allPlannedIds.length}</strong> 道菜
            {uniqueRecipeCount > 0 && <small>（{uniqueRecipeCount} 个不重样菜谱）</small>}
          </h2>
          <p className="muted">
            排好周一到周日的菜单后，一键导出到购物清单，系统会自动把鸡蛋、番茄、葱姜等重复食材合并汇总。
          </p>
        </div>

        <div className="row-actions">
          <button
            type="button"
            className="button dark"
            disabled={!ready || allPlannedIds.length === 0}
            onClick={exportWeekToShopping}
          >
            <Icon name="bag" size={16} /> 一键汇总本周食材到清单
          </button>
          {allPlannedIds.length > 0 && (
            <button
              type="button"
              className="button outline"
              disabled={!ready}
              onClick={() => {
                clearWeeklyPlan();
                setStatus("已清空本周菜单安排。");
              }}
            >
              清空本周
            </button>
          )}
        </div>

        {status && (
          <p className="inline-status" role="status">
            {status}{" "}
            <Link href="/shopping" className="text-link">
              去购物清单查看合并结果 <Icon name="arrow" size={14} />
            </Link>
          </p>
        )}
      </section>

      <section className="planner-templates" aria-label="一键套用周计划模板">
        {starterTemplates.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            className="template-card"
            disabled={!ready}
            onClick={() => {
              setWeeklyPlan(tpl.plan);
              setStatus(`已套用「${tpl.title}」，你可以继续按口味替换任意一天。`);
            }}
          >
            <span className="template-tag">一键套用</span>
            <strong>{tpl.title}</strong>
            <small>{tpl.desc}</small>
          </button>
        ))}
      </section>

      <div className="week-grid">
        {dayKeys.map((day) => {
          const dayIds = weeklyPlan[day];
          const meta = dayLabels[day];
          return (
            <section key={day} className="panel day-card" aria-label={meta.full}>
              <div className="day-card-head">
                <div>
                  <strong>{meta.short}</strong>
                  <small>{meta.sub}</small>
                </div>
                <button
                  type="button"
                  className="button outline small"
                  disabled={!ready}
                  onClick={() => {
                    setPickingDay(day);
                    setSearchQuery("");
                  }}
                >
                  <Icon name="plus" size={13} /> 选菜
                </button>
              </div>

              {dayIds.length === 0 ? (
                <p className="day-empty">暂未排菜，点右上角加 1–2 道</p>
              ) : (
                <ul className="day-dish-list">
                  {dayIds.map((id) => {
                    const builtIn = builtInMap.get(id);
                    const custom = customMap.get(id);
                    const title = builtIn?.title ?? custom?.title ?? "已移除菜谱";
                    const time = builtIn?.timeMinutes ?? custom?.timeMinutes ?? 15;
                    const href = builtIn ? `/recipes/${id}` : "/my-recipes";
                    return (
                      <li key={id} className="day-dish-item">
                        <Link href={href} className="day-dish-link">
                          {builtIn ? (
                            <span className="day-dish-thumb">
                              <Image
                                src={tutorialIllustration(builtIn.illustration)}
                                alt=""
                                fill
                                sizes="48px"
                              />
                            </span>
                          ) : (
                            <span className="day-dish-thumb custom-thumb">
                              <Icon name="utensils" size={16} />
                            </span>
                          )}
                          <span>
                            <strong>{title}</strong>
                            <small>{time} 分钟</small>
                          </span>
                        </Link>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`从${meta.short}移除${title}`}
                          onClick={() => removeRecipeFromDay(day, id)}
                        >
                          <Icon name="close" size={14} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {pickingDay && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`为${dayLabels[pickingDay].full}添加菜谱`}
          onClick={() => setPickingDay(null)}
        >
          <div className="settings-dialog picker-dialog" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="icon-btn modal-close"
              aria-label="关闭选菜弹窗"
              onClick={() => setPickingDay(null)}
            >
              <Icon name="close" size={18} />
            </button>
            <span className="eyebrow">ADD TO {dayLabels[pickingDay].short}</span>
            <h2>给{dayLabels[pickingDay].full}加一道菜</h2>

            <div className="catalog-search picker-search">
              <Icon name="search" size={15} />
              <input
                type="search"
                placeholder="搜菜名、中餐、西餐、日餐或私房菜…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                autoFocus
              />
            </div>

            <ul className="picker-list">
              {pickerOptions.map((item) => {
                const alreadyAdded = weeklyPlan[pickingDay].includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`picker-row${alreadyAdded ? " added" : ""}`}
                      disabled={alreadyAdded}
                      onClick={() => {
                        addRecipeToDay(pickingDay, item.id);
                        setStatus(`已将「${item.title}」加入${dayLabels[pickingDay].short}。`);
                      }}
                    >
                      {item.illustration ? (
                        <span className="day-dish-thumb">
                          <Image
                            src={tutorialIllustration(item.illustration)}
                            alt=""
                            fill
                            sizes="44px"
                          />
                        </span>
                      ) : (
                        <span className="day-dish-thumb custom-thumb">
                          <Icon name="utensils" size={16} />
                        </span>
                      )}
                      <span className="picker-row-copy">
                        <strong>{item.title}</strong>
                        <small>{item.meta}</small>
                      </span>
                      <span className="picker-row-action">
                        {alreadyAdded ? (
                          <>
                            <Icon name="check" size={14} /> 已选
                          </>
                        ) : (
                          <>
                            <Icon name="plus" size={14} /> 加入
                          </>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
