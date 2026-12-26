import type { GuideStep } from "@/data/recipe-guides";
import type { Ingredient } from "@/lib/types";

export type MultiDishInput = {
  id: string;
  title: string;
  timeMinutes: number;
  servings: number;
  ingredients: readonly Ingredient[];
  steps: readonly GuideStep[];
};

export type OrchestrationStage = "prep" | "long-cook" | "main-cook" | "fast-finish";

export type OrchestratedStep = {
  key: string;
  dishId: string;
  dishTitle: string;
  dishIndex: number;
  stage: OrchestrationStage;
  stageLabel: string;
  originalStepIndex: number;
  totalDishSteps: number;
  phase: string;
  text: string;
  successSignal: string;
  tip?: string;
  timerSeconds?: number;
  isKeyStep?: boolean;
  keyFocus?: string;
  visual?: GuideStep["visual"];
};

export type MultiDishTimeline = {
  steps: OrchestratedStep[];
  sequentialMinutes: number;
  estimatedParallelMinutes: number;
  savedMinutes: number;
  strategySummary: string;
};

const stageMeta: Record<OrchestrationStage, { order: number; label: string }> = {
  prep: { order: 0, label: "阶段 1 · 统一备料洗切" },
  "long-cook": { order: 1, label: "阶段 2 · 先开火炖煮 / 蒸菜（后台计时）" },
  "main-cook": { order: 2, label: "阶段 3 · 中段主菜烹调" },
  "fast-finish": { order: 3, label: "阶段 4 · 最后快炒青菜 & 同步热出锅" },
};

function isFastDish(dish: MultiDishInput): boolean {
  return dish.timeMinutes <= 14 || /菜心|小白菜|菠菜|生菜|沙拉|拌|冷奴|黄瓜|紫菜/.test(dish.title);
}

function isLongSimmerOrSteamDish(dish: MultiDishInput): boolean {
  return (
    dish.timeMinutes >= 22 ||
    /汤|炖|蒸|咖喱|鸡翅|牛腩|茶碗蒸/.test(dish.title) ||
    dish.steps.some((s) => (s.timerSeconds ?? 0) >= 240)
  );
}

export function buildMultiDishTimeline(
  dishes: readonly MultiDishInput[],
  options: { singleBurner?: boolean } = {},
): MultiDishTimeline {
  const bucketed: Record<OrchestrationStage, OrchestratedStep[]> = {
    prep: [],
    "long-cook": [],
    "main-cook": [],
    "fast-finish": [],
  };

  dishes.forEach((dish, dishIndex) => {
    const fast = isFastDish(dish);
    const longCook = isLongSimmerOrSteamDish(dish);

    dish.steps.forEach((step, stepIdx) => {
      let stage: OrchestrationStage;
      const isLast = stepIdx === dish.steps.length - 1;

      if (stepIdx === 0) {
        stage = "prep";
      } else if (longCook && !isLast) {
        stage = "long-cook";
      } else if (fast || isLast) {
        // Put quick-dish cooking & final plating at the end so everything hits the table hot together
        stage = fast || /装盘|盛盘|盛碗|淋|撒|出锅|上桌|切/.test(step.phase) ? "fast-finish" : "main-cook";
      } else {
        stage = "main-cook";
      }

      bucketed[stage].push({
        key: `${dish.id}-${stepIdx}`,
        dishId: dish.id,
        dishTitle: dish.title,
        dishIndex,
        stage,
        stageLabel: stageMeta[stage].label,
        originalStepIndex: stepIdx,
        totalDishSteps: dish.steps.length,
        phase: step.phase,
        text: step.text,
        successSignal: step.successSignal,
        tip: step.tip,
        timerSeconds: step.timerSeconds,
        isKeyStep: step.isKeyStep,
        keyFocus: step.keyFocus,
        visual: step.visual,
      });
    });
  });

  // Inside each stage, keep each dish's own step order intact
  const steps: OrchestratedStep[] = [
    ...bucketed.prep,
    ...bucketed["long-cook"],
    ...bucketed["main-cook"],
    ...bucketed["fast-finish"],
  ];

  const sequentialMinutes = dishes.reduce((sum, d) => sum + d.timeMinutes, 0);
  const longest = dishes.reduce((max, d) => Math.max(max, d.timeMinutes), 0);
  const overlapFactor = options.singleBurner ? 0.85 : 0.68;
  const estimatedParallelMinutes =
    dishes.length <= 1
      ? sequentialMinutes
      : Math.max(longest + 4, Math.round(sequentialMinutes * overlapFactor));
  const savedMinutes = Math.max(0, sequentialMinutes - estimatedParallelMinutes);

  const strategySummary = options.singleBurner
    ? "单灶头顺手节奏：先一次性洗切备料，先做耐放菜或炖汤，最后 2 分钟快炒青菜，避免反复刷锅。"
    : "双灶并行节奏：统一备料后先开炖/蒸菜挂后台计时，趁空闲炒主菜，最后 2 分钟快炒青菜同步热腾腾上桌。";

  return {
    steps,
    sequentialMinutes,
    estimatedParallelMinutes,
    savedMinutes,
    strategySummary,
  };
}
