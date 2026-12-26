"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MultiBurnerTimers } from "@/components/tools/multi-burner-timers";
import { SafeTempGuide } from "@/components/tools/safe-temp-guide";
import { SeasoningCalculator } from "@/components/tools/seasoning-calculator";
import { ServingsUnitScaler } from "@/components/tools/servings-unit-scaler";
import type { Ingredient } from "@/lib/types";

export type ToolRecipe = {
  id: string;
  title: string;
  servings: number;
  timeMinutes: number;
  ingredients: readonly Ingredient[];
};

type ToolTab = "timers" | "seasoning" | "scale" | "temp";

const tabs: { id: ToolTab; label: string; icon: IconName }[] = [
  { id: "timers", label: "多灶头计时器", icon: "clock" },
  { id: "seasoning", label: "调味比例换算", icon: "scale" },
  { id: "scale", label: "份量与单位换算", icon: "utensils" },
  { id: "temp", label: "安全温度与火候", icon: "thermometer" },
];

export function KitchenTools({ recipes }: { recipes: readonly ToolRecipe[] }) {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");
  const resolvedInitial: ToolTab =
    initialTab === "seasoning" || initialTab === "scale" || initialTab === "temp" ? initialTab : "timers";

  const [tab, setTab] = useState<ToolTab>(resolvedInitial);

  useEffect(() => {
    if (initialTab === "timers" || initialTab === "seasoning" || initialTab === "scale" || initialTab === "temp") {
      setTab(initialTab);
    }
  }, [initialTab]);

  return (
    <div className="tools-page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">KITCHEN PRACTICE STUDIO</span>
          <h1>
            厨房工具箱<span className="heading-dot">。</span>
          </h1>
          <p>站在灶台边随时打开：同步管理多口锅的计时、按克重换算调味、按人数缩放菜谱食材与核对安全熟度。</p>
        </div>
      </div>

      <div className="practice-tabs" role="tablist" aria-label="厨房工具切换">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "active" : ""}
            onClick={() => setTab(item.id)}
          >
            <Icon name={item.icon} size={16} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {tab === "timers" && <MultiBurnerTimers />}
      {tab === "seasoning" && <SeasoningCalculator />}
      {tab === "scale" && <ServingsUnitScaler recipes={recipes} />}
      {tab === "temp" && <SafeTempGuide />}
    </div>
  );
}
