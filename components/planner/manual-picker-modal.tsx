"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { plannerDayLabels } from "@/components/planner/week-board";
import type { PlannerRecipe } from "@/components/weekly-planner";
import { tutorialThumb } from "@/data/tutorials";
import { evaluateRecipeEquipment } from "@/lib/equipment";
import { getDietaryTags, type DietaryTag, type SmartPlannerCandidate } from "@/lib/meal-planner-engine";
import type { NutritionEstimate } from "@/lib/nutrition";
import type { DayKey, KitchenEquipment } from "@/lib/types";

type PickerFilter = "all" | "chinese" | "western" | "japanese" | "fat-loss" | "low-oil" | "weight-control" | "custom";

const pickerFilters: { id: PickerFilter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "fat-loss", label: "减脂餐" },
  { id: "weight-control", label: "控体重" },
  { id: "low-oil", label: "少油清爽" },
  { id: "chinese", label: "中餐" },
  { id: "western", label: "西餐" },
  { id: "japanese", label: "日餐" },
  { id: "custom", label: "私房菜" },
];

const tagBadges: Partial<Record<DietaryTag, string>> = {
  "fat-loss": "减脂",
  "low-oil": "少油",
  "weight-control": "控体重",
};

export function ManualPickerModal({
  day,
  selectedIds,
  allCandidates,
  builtInMap,
  nutritionMap,
  equipment,
  onlyDoable,
  replacingDish,
  onToggleDish,
  onReplaceDish,
  onClose,
}: {
  day: DayKey;
  selectedIds: readonly string[];
  allCandidates: readonly SmartPlannerCandidate[];
  builtInMap: Map<string, PlannerRecipe>;
  nutritionMap?: Map<string, NutritionEstimate>;
  equipment: KitchenEquipment;
  onlyDoable: boolean;
  replacingDish?: { id: string; title: string } | null;
  onToggleDish: (id: string, title: string, alreadyAdded: boolean) => void;
  onReplaceDish?: (oldId: string, newId: string, newTitle: string) => void;
  onClose: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [pickerFilter, setPickerFilter] = useState<PickerFilter>("all");

  const pickerOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allCandidates.map((c) => {
      const builtIn = builtInMap.get(c.id);
      const tags = getDietaryTags(c);
      const equipCheck = builtIn
        ? evaluateRecipeEquipment(builtIn, equipment)
        : { compatible: true, missingRequired: [], tips: [] };
      const nut = nutritionMap?.get(c.id);
      return {
        id: c.id,
        title: c.categoryId === "custom" ? `${c.title}（私房菜）` : c.title,
        categoryId: c.categoryId,
        tags,
        equipCheck,
        nut,
        meta: builtIn
          ? `${builtIn.categoryTitle} · ${builtIn.timeMinutes} 分钟 · ${builtIn.difficulty}`
          : `${c.difficulty} · ${c.timeMinutes} 分钟`,
        illustration: builtIn?.illustration ?? null,
      };
    });

    return list.filter((item) => {
      if (onlyDoable && !item.equipCheck.compatible) return false;
      if (pickerFilter === "chinese" && item.categoryId !== "chinese") return false;
      if (pickerFilter === "western" && item.categoryId !== "western") return false;
      if (pickerFilter === "japanese" && item.categoryId !== "japanese") return false;
      if (pickerFilter === "custom" && item.categoryId !== "custom") return false;
      if (
        (pickerFilter === "fat-loss" || pickerFilter === "low-oil" || pickerFilter === "weight-control") &&
        !item.tags.includes(pickerFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return `${item.title} ${item.meta}`.toLowerCase().includes(q);
    });
  }, [allCandidates, builtInMap, equipment, nutritionMap, onlyDoable, pickerFilter, searchQuery]);

  const dayMeta = plannerDayLabels[day];
  const isReplaceMode = Boolean(replacingDish && onReplaceDish);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isReplaceMode ? `替换${dayMeta.full}的${replacingDish!.title}` : `为${dayMeta.full}自选菜谱`}
      onClick={onClose}
    >
      <div className="settings-dialog picker-dialog" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="icon-btn modal-close" aria-label="关闭选菜弹窗" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
        <span className="eyebrow">
          {isReplaceMode ? `REPLACE SLOT · ${dayMeta.short}` : `MANUAL PICK · ${dayMeta.short}`}
        </span>
        <h2>
          {isReplaceMode
            ? `替换${dayMeta.full}的「${replacingDish!.title}」`
            : `给${dayMeta.full}自选菜谱`}
        </h2>

        <div className="catalog-search picker-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            placeholder="搜菜名、三文鱼、虾仁、豆腐、咖喱…"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            autoFocus
          />
        </div>

        <div className="pill-options picker-filter-pills">
          {pickerFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={pickerFilter === f.id ? "active" : ""}
              onClick={() => setPickerFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ul className="picker-list">
          {pickerOptions.length === 0 ? (
            <li className="day-empty" style={{ textAlign: "center" }}>
              当前筛选或锅具条件下暂无匹配菜谱，可放宽条件或修改锅具设置。
            </li>
          ) : (
            pickerOptions.map((item) => {
              const alreadyAdded = selectedIds.includes(item.id);
              const isCurrentSlot = replacingDish?.id === item.id;
              const badges = item.tags
                .map((t) => tagBadges[t])
                .filter(Boolean)
                .slice(0, 2);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`picker-row${alreadyAdded ? " added" : ""}`}
                    disabled={isReplaceMode && isCurrentSlot}
                    onClick={() => {
                      if (isReplaceMode && replacingDish && onReplaceDish) {
                        onReplaceDish(replacingDish.id, item.id, item.title);
                      } else {
                        onToggleDish(item.id, item.title, alreadyAdded);
                      }
                    }}
                  >
                    {item.illustration ? (
                      <span className="day-dish-thumb">
                        <Image src={tutorialThumb(item.illustration)} alt="" fill sizes="44px" loading="lazy" />
                      </span>
                    ) : (
                      <span className="day-dish-thumb custom-thumb">
                        <Icon name="utensils" size={16} />
                      </span>
                    )}
                    <span className="picker-row-copy">
                      <strong>{item.title}</strong>
                      <small>
                        {item.meta}
                        {badges.length > 0 && ` · ${badges.join(" / ")}`}
                      </small>
                      {item.nut && (
                        <span className="picker-nut-line">
                          {item.nut.perServingKcal} kcal · 蛋 {item.nut.perServingProteinG}g · 碳{" "}
                          {item.nut.perServingCarbsG}g · 脂 {item.nut.perServingFatG}g
                        </span>
                      )}
                      {!item.equipCheck.compatible && (
                        <span className="equip-missing-inline">
                          <Icon name="warning" size={11} /> 缺 {item.equipCheck.missingRequired.join("、")}
                        </span>
                      )}
                    </span>
                    <span className="picker-row-action">
                      {isReplaceMode ? (
                        isCurrentSlot ? (
                          <>当前菜品</>
                        ) : (
                          <>
                            <Icon name="swap" size={14} /> 换成这道
                          </>
                        )
                      ) : alreadyAdded ? (
                        <>
                          <Icon name="check" size={14} /> 已选（点取消）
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
            })
          )}
        </ul>
      </div>
    </div>
  );
}
