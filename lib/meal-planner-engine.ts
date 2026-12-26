import { evaluateRecipeEquipment, getMatchedAvoidances } from "@/lib/equipment";
import { isCoreIngredient } from "@/lib/fridge";
import type { DayKey, DietaryAvoidId, KitchenEquipment, RecipeCategoryId, WeeklyPlan } from "@/lib/types";

export type MealRole = "main" | "veggie" | "soup" | "staple";

export type DietaryTag = "fat-loss" | "weight-control" | "low-oil" | "quick" | "comfort";

export type PlannerSeriesId =
  | "balanced-all"
  | "fat-loss"
  | "weight-control"
  | "low-oil"
  | "chinese-home"
  | "western-daily"
  | "japanese-comfort"
  | "workday-fast";

export type PlannerSeriesMeta = {
  id: PlannerSeriesId;
  title: string;
  shortTitle: string;
  badge: string;
  description: string;
  defaultDishesPerDay: 1 | 2 | 3;
};

export const plannerSeriesList: readonly PlannerSeriesMeta[] = [
  {
    id: "fat-loss",
    title: "高蛋白减脂餐",
    shortTitle: "减脂餐",
    badge: "高蛋白 · 控热量",
    description: "优选三文鱼、青花鱼、鳕鱼、虾仁、鸡胸、豆腐与清汤沙拉，高蛋白强饱腹、严格避开重糖重油。",
    defaultDishesPerDay: 2,
  },
  {
    id: "weight-control",
    title: "控体重均衡轻食",
    shortTitle: "控体重",
    badge: "低升糖 · 吃饱不胖",
    description: "兼顾优质蛋白、高纤维蔬菜与温和主食，拒绝极端节食，适合日常长期稳体重。",
    defaultDishesPerDay: 2,
  },
  {
    id: "low-oil",
    title: "少油清爽 · 零油烟",
    shortTitle: "少油清爽",
    badge: "蒸 / 灼 / 煮 / 拌",
    description: "以白灼、清蒸、水煮、冷拌、清汤和极薄油嫩煎为主，肠胃无负担、租房小厨房也不呛烟。",
    defaultDishesPerDay: 2,
  },
  {
    id: "chinese-home",
    title: "中餐经典下饭系列",
    shortTitle: "偏中餐",
    badge: "37 道家常中菜",
    description: "围绕地道中国家常菜排布一周，一荤一素配快手汤，热锅香气足、顿顿下饭。",
    defaultDishesPerDay: 2,
  },
  {
    id: "western-daily",
    title: "西餐日常轻料理",
    shortTitle: "偏西餐",
    badge: "13 道西式简餐",
    description: "煎鱼排、柠檬鸡排、牛油果轻食碗、意面与浓汤轮换，少工序、颜值高。",
    defaultDishesPerDay: 2,
  },
  {
    id: "japanese-comfort",
    title: "日餐温暖定食系列",
    shortTitle: "偏日餐",
    badge: "11 道日式家常",
    description: "咖喱鸡、牛丼、亲子丼、照烧鸡腿、盐煎青花鱼、茶碗蒸、冷奴豆腐与味噌汤，治愈好做。",
    defaultDishesPerDay: 2,
  },
  {
    id: "workday-fast",
    title: "下班 18 分钟快手周",
    shortTitle: "快手简餐",
    badge: "≤18 分钟秒出锅",
    description: "全部筛选洗切简单、18 分钟内能上桌的高频快手菜，工作日晚餐告别外卖。",
    defaultDishesPerDay: 2,
  },
  {
    id: "balanced-all",
    title: "中 / 西 / 日综合不重样",
    shortTitle: "全系混搭",
    badge: "61 道全库轮换",
    description: "不限定单一菜系，从全部菜谱库按荤素汤均衡搭配，每天都有新鲜感。",
    defaultDishesPerDay: 2,
  },
];

export type SmartPlannerCandidate = {
  id: string;
  title: string;
  categoryId: RecipeCategoryId | "custom";
  timeMinutes: number;
  difficulty: string;
  ingredientNames: readonly string[];
  tools?: readonly string[];
};

const soupIds = new Set([
  "tomato-tofu-soup",
  "carrot-corn-soup",
  "seaweed-egg-soup",
  "radish-meatball-soup",
  "miso-tofu-soup",
  "mushroom-milk-soup",
  "steamed-egg-custard",
  "chawanmushi-shrimp",
]);

const stapleIds = new Set([
  "scallion-oil-noodles",
  "tomato-pasta",
  "tomato-cheese-toast",
  "apple-oatmeal",
  "oyakodon",
  "gyudon-beef-bowl",
  "japanese-curry-chicken",
]);

const veggieIds = new Set([
  "blanched-choy-sum",
  "hot-sour-shredded-potatoes",
  "three-earth-vegetables",
  "sweet-sour-lotus-root",
  "napa-vermicelli",
  "sesame-cabbage",
  "cucumber-salad",
  "lemon-broccoli",
  "bok-choy",
  "stir-fried-zucchini",
  "garlic-cabbage",
  "mushroom-broccoli",
  "mushroom-greens",
  "butter-spinach",
  "garden-salad",
  "herbed-skillet-potatoes",
  "cold-tofu-hiyayakko",
]);

const fatLossIds = new Set([
  "garlic-broccoli-shrimp",
  "cold-shredded-chicken",
  "celery-lily-shrimp",
  "scrambled-egg-shrimp",
  "avocado-egg-salad",
  "garlic-herb-salmon",
  "salt-grilled-mackerel",
  "chawanmushi-shrimp",
  "cold-tofu-hiyayakko",
  "poached-chicken",
  "steamed-fish",
  "lemon-pan-chicken",
  "pan-seared-cod",
  "pepper-chicken",
  "pan-fried-tofu",
  "scallion-braised-tofu",
  "blanched-choy-sum",
  "lemon-broccoli",
  "mushroom-broccoli",
  "garden-salad",
  "cucumber-salad",
  "sesame-cabbage",
  "tomato-tofu-soup",
  "miso-tofu-soup",
  "seaweed-egg-soup",
  "steamed-egg-custard",
  "bok-choy",
  "stir-fried-zucchini",
]);

const weightControlIds = new Set([
  ...fatLossIds,
  "tomato-eggs",
  "scallion-egg",
  "fried-egg",
  "cheese-omelette",
  "tamagoyaki",
  "garlic-cabbage",
  "mushroom-greens",
  "soy-glazed-tofu",
  "carrot-corn-soup",
  "radish-meatball-soup",
  "apple-oatmeal",
  "sweet-sour-lotus-root",
  "napa-vermicelli",
  "butter-spinach",
  "oyakodon",
]);

const lowOilIds = new Set([
  "blanched-choy-sum",
  "steamed-egg-custard",
  "steamed-fish",
  "poached-chicken",
  "cold-shredded-chicken",
  "cold-tofu-hiyayakko",
  "chawanmushi-shrimp",
  "avocado-egg-salad",
  "garlic-broccoli-shrimp",
  "celery-lily-shrimp",
  "salt-grilled-mackerel",
  "garlic-herb-salmon",
  "tomato-tofu-soup",
  "carrot-corn-soup",
  "seaweed-egg-soup",
  "miso-tofu-soup",
  "radish-meatball-soup",
  "cucumber-salad",
  "sesame-cabbage",
  "lemon-broccoli",
  "garden-salad",
  "apple-oatmeal",
  "sweet-sour-lotus-root",
  "napa-vermicelli",
  "gyudon-beef-bowl",
  "oyakodon",
]);

const spicyPattern = /(豆瓣酱|干辣椒|花椒|辣椒)/;

export function inferMealRole(recipe: SmartPlannerCandidate): MealRole {
  if (soupIds.has(recipe.id)) return "soup";
  if (stapleIds.has(recipe.id)) return "staple";
  if (veggieIds.has(recipe.id)) return "veggie";
  if (/(汤|羹|蒸蛋|茶碗蒸)/.test(recipe.title)) return "soup";
  if (/(面|饭|丼|粥|吐司|卷饼)/.test(recipe.title)) return "staple";
  if (/(鸡|猪|牛|鱼|虾|蛋|豆腐|肉)/.test(recipe.title)) return "main";
  return "veggie";
}

export function getDietaryTags(recipe: SmartPlannerCandidate): DietaryTag[] {
  const tags: DietaryTag[] = [];
  if (fatLossIds.has(recipe.id)) tags.push("fat-loss");
  if (weightControlIds.has(recipe.id)) tags.push("weight-control");
  if (lowOilIds.has(recipe.id)) tags.push("low-oil");
  if (recipe.timeMinutes <= 18) tags.push("quick");
  if (tags.length === 0) tags.push("comfort");
  return tags;
}

export function isSpicyRecipe(recipe: SmartPlannerCandidate): boolean {
  return (
    spicyPattern.test(recipe.title) ||
    recipe.ingredientNames.some((name) => spicyPattern.test(name))
  );
}

export type SmartPlanOptions = {
  seriesId: PlannerSeriesId;
  cuisineFilter: "all" | RecipeCategoryId;
  dishesPerDay: 1 | 2 | 3;
  maxTimeMinutes: 0 | 15 | 20 | 30;
  avoidSpicy: boolean;
  includeCustom: boolean;
  seed: number;
  equipment?: KitchenEquipment;
  onlyDoableWithEquipment?: boolean;
  avoidances?: readonly DietaryAvoidId[];
  minimizeWaste?: boolean;
};

const orderedDays: readonly DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

function deterministicShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed * 1664525 + 1013904223) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function filterCandidatesForOptions(
  candidates: readonly SmartPlannerCandidate[],
  options: SmartPlanOptions,
): SmartPlannerCandidate[] {
  const effectiveAvoidances: DietaryAvoidId[] = [
    ...(options.avoidances ?? options.equipment?.avoidances ?? []),
    ...(options.avoidSpicy ? (["spicy"] as const) : []),
  ];

  return candidates.filter((item) => {
    if (!options.includeCustom && item.categoryId === "custom") return false;
    if (
      options.onlyDoableWithEquipment &&
      options.equipment &&
      item.tools &&
      item.tools.length > 0 &&
      !evaluateRecipeEquipment({ id: item.id, title: item.title, tools: item.tools }, options.equipment).compatible
    ) {
      return false;
    }
    if (effectiveAvoidances.length > 0 && getMatchedAvoidances(item, effectiveAvoidances).length > 0) {
      return false;
    }
    if (options.cuisineFilter !== "all" && item.categoryId !== options.cuisineFilter && item.categoryId !== "custom") {
      return false;
    }
    if (options.maxTimeMinutes > 0 && item.timeMinutes > options.maxTimeMinutes) {
      return false;
    }
    if (options.avoidSpicy && isSpicyRecipe(item)) {
      return false;
    }

    switch (options.seriesId) {
      case "fat-loss":
        return item.categoryId === "custom" || fatLossIds.has(item.id);
      case "weight-control":
        return item.categoryId === "custom" || weightControlIds.has(item.id);
      case "low-oil":
        return item.categoryId === "custom" || lowOilIds.has(item.id);
      case "chinese-home":
        return item.categoryId === "chinese" || item.categoryId === "custom";
      case "western-daily":
        return item.categoryId === "western" || item.categoryId === "custom";
      case "japanese-comfort":
        return item.categoryId === "japanese" || item.categoryId === "custom";
      case "workday-fast":
        return item.timeMinutes <= 18;
      case "balanced-all":
      default:
        return true;
    }
  });
}

function getFreshIngredients(recipe: SmartPlannerCandidate): string[] {
  return recipe.ingredientNames
    .map((n) => n.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim())
    .filter((n) => n.length > 0 && isCoreIngredient(n));
}

function pickFromBucket(
  bucket: readonly SmartPlannerCandidate[],
  usedGlobal: Set<string>,
  usedToday: Set<string>,
  recentFresh?: Set<string>,
): SmartPlannerCandidate | null {
  const freshPool = bucket.filter((r) => !usedGlobal.has(r.id) && !usedToday.has(r.id));
  const pool = freshPool.length > 0 ? freshPool : bucket.filter((r) => !usedToday.has(r.id));
  if (pool.length === 0) return null;
  if (!recentFresh || recentFresh.size === 0) return pool[0];

  // Zero-waste preference: boost dishes sharing perishable ingredients with recent days
  let best = pool[0];
  let bestOverlap = -1;
  for (const cand of pool.slice(0, 12)) {
    const overlap = getFreshIngredients(cand).filter((ing) => recentFresh.has(ing)).length;
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      best = cand;
    }
  }
  return best;
}

function pickDayDishes(
  pool: readonly SmartPlannerCandidate[],
  dishesPerDay: 1 | 2 | 3,
  usedGlobal: Set<string>,
  recentFresh?: Set<string>,
): string[] {
  if (pool.length === 0) return [];
  const mains = pool.filter((r) => {
    const role = inferMealRole(r);
    return role === "main" || role === "staple";
  });
  const veggies = pool.filter((r) => inferMealRole(r) === "veggie");
  const soups = pool.filter((r) => inferMealRole(r) === "soup");
  const lightSides = [...veggies, ...soups];

  const usedToday = new Set<string>();
  const picked: string[] = [];

  const take = (buckets: readonly (readonly SmartPlannerCandidate[])[]) => {
    for (const bucket of buckets) {
      const candidate = pickFromBucket(bucket, usedGlobal, usedToday, recentFresh);
      if (candidate) {
        usedToday.add(candidate.id);
        usedGlobal.add(candidate.id);
        picked.push(candidate.id);
        return;
      }
    }
  };

  if (dishesPerDay === 1) {
    take([mains, pool]);
  } else if (dishesPerDay === 2) {
    take([mains, pool]);
    take([lightSides, veggies, soups, pool]);
  } else {
    take([mains, pool]);
    take([veggies, lightSides, pool]);
    take([soups, lightSides, pool]);
  }

  return picked;
}

export function generateSmartWeeklyPlan(
  allCandidates: readonly SmartPlannerCandidate[],
  options: SmartPlanOptions,
): { plan: WeeklyPlan; matchedPoolCount: number } {
  const filtered = filterCandidatesForOptions(allCandidates, options);
  const effectiveAvoidances: DietaryAvoidId[] = [
    ...(options.avoidances ?? options.equipment?.avoidances ?? []),
    ...(options.avoidSpicy ? (["spicy"] as const) : []),
  ];
  const equipmentSafeFallback = allCandidates.filter((c) => {
    if (!options.includeCustom && c.categoryId === "custom") return false;
    if (options.avoidSpicy && isSpicyRecipe(c)) return false;
    if (effectiveAvoidances.length > 0 && getMatchedAvoidances(c, effectiveAvoidances).length > 0) return false;
    if (
      options.onlyDoableWithEquipment &&
      options.equipment &&
      c.tools &&
      c.tools.length > 0 &&
      !evaluateRecipeEquipment({ id: c.id, title: c.title, tools: c.tools }, options.equipment).compatible
    ) {
      return false;
    }
    return true;
  });
  const effectivePool =
    filtered.length >= 4
      ? filtered
      : equipmentSafeFallback.length > 0
        ? equipmentSafeFallback
        : filtered;

  const shuffled = deterministicShuffle(effectivePool, options.seed + 17);
  const candidateLookup = new Map(shuffled.map((c) => [c.id, c]));
  const usedGlobal = new Set<string>();
  const plan: WeeklyPlan = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
  const useZeroWaste = options.minimizeWaste !== false;
  let prevDayFresh = new Set<string>();

  for (const day of orderedDays) {
    const pickedIds = pickDayDishes(
      shuffled,
      options.dishesPerDay,
      usedGlobal,
      useZeroWaste ? prevDayFresh : undefined,
    );
    plan[day] = pickedIds;
    const nextFresh = new Set<string>();
    for (const id of pickedIds) {
      const c = candidateLookup.get(id);
      if (c) getFreshIngredients(c).forEach((ing) => nextFresh.add(ing));
    }
    prevDayFresh = nextFresh;
  }

  return { plan, matchedPoolCount: filtered.length };
}

export type WeeklyPlanMetrics = {
  plannedDishCount: number;
  activeDays: number;
  totalKcal: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  avgDailyKcal: number;
  avgDailyProteinG: number;
  avgDailyCarbsG: number;
  avgDailyFatG: number;
  uniqueFreshCount: number;
  reusedIngredients: string[];
  reuseRatePercent: number;
};

export function analyzeWeeklyPlanMetrics(
  plan: WeeklyPlan,
  candidateMap: Map<string, SmartPlannerCandidate>,
  nutritionMap: Map<
    string,
    {
      perServingKcal: number;
      perServingProteinG: number;
      perServingCarbsG?: number;
      perServingFatG?: number;
    }
  >,
): WeeklyPlanMetrics {
  let plannedDishCount = 0;
  let activeDays = 0;
  let totalKcal = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  const freshCounts = new Map<string, number>();

  for (const day of orderedDays) {
    const ids = plan[day];
    if (ids.length > 0) activeDays++;
    for (const id of ids) {
      plannedDishCount++;
      const nut = nutritionMap.get(id);
      if (nut) {
        totalKcal += nut.perServingKcal;
        totalProtein += nut.perServingProteinG;
        totalCarbs += nut.perServingCarbsG ?? 0;
        totalFat += nut.perServingFatG ?? 0;
      }
      const cand = candidateMap.get(id);
      if (cand) {
        const uniqueInDish = new Set(getFreshIngredients(cand));
        for (const ing of uniqueInDish) {
          freshCounts.set(ing, (freshCounts.get(ing) ?? 0) + 1);
        }
      }
    }
  }

  const reusedIngredients = [...freshCounts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  const uniqueFreshCount = freshCounts.size;
  const reuseRatePercent = uniqueFreshCount
    ? Math.round((reusedIngredients.length / uniqueFreshCount) * 100)
    : 0;

  return {
    plannedDishCount,
    activeDays,
    totalKcal: Math.round(totalKcal),
    totalProteinG: Math.round(totalProtein),
    totalCarbsG: Math.round(totalCarbs),
    totalFatG: Math.round(totalFat),
    avgDailyKcal: activeDays ? Math.round(totalKcal / activeDays / 10) * 10 : 0,
    avgDailyProteinG: activeDays ? Math.round(totalProtein / activeDays) : 0,
    avgDailyCarbsG: activeDays ? Math.round(totalCarbs / activeDays) : 0,
    avgDailyFatG: activeDays ? Math.round(totalFat / activeDays) : 0,
    uniqueFreshCount,
    reusedIngredients,
    reuseRatePercent,
  };
}

export function rerollSingleDayPlan(
  day: DayKey,
  currentPlan: WeeklyPlan,
  allCandidates: readonly SmartPlannerCandidate[],
  options: SmartPlanOptions,
): string[] {
  const filtered = filterCandidatesForOptions(allCandidates, options);
  const equipmentSafe = allCandidates.filter((c) => {
    if (
      options.onlyDoableWithEquipment &&
      options.equipment &&
      c.tools &&
      c.tools.length > 0 &&
      !evaluateRecipeEquipment({ id: c.id, title: c.title, tools: c.tools }, options.equipment).compatible
    ) {
      return false;
    }
    return true;
  });
  const effectivePool =
    filtered.length >= options.dishesPerDay
      ? filtered
      : equipmentSafe.length > 0
        ? equipmentSafe
        : filtered;
  const shuffled = deterministicShuffle(effectivePool, options.seed * 31 + orderedDays.indexOf(day) + 7);
  const usedOtherDays = new Set<string>();
  for (const d of orderedDays) {
    if (d === day) continue;
    for (const id of currentPlan[d]) usedOtherDays.add(id);
  }
  // Prefer dishes different from current day too
  for (const id of currentPlan[day]) usedOtherDays.add(id);
  return pickDayDishes(shuffled, options.dishesPerDay, usedOtherDays);
}

export type CuratedWeekTemplate = {
  id: string;
  seriesLabel: string;
  title: string;
  desc: string;
  plan: WeeklyPlan;
};

export const curatedWeekTemplates: readonly CuratedWeekTemplate[] = [
  {
    id: "fat-loss-week",
    seriesLabel: "高蛋白减脂餐",
    title: "7 天高蛋白减脂燃脂周",
    desc: "三文鱼、虾仁、青花鱼、手撕鸡丝与低油清汤交替，强饱腹低负担",
    plan: {
      mon: ["garlic-broccoli-shrimp", "tomato-tofu-soup"],
      tue: ["cold-shredded-chicken", "blanched-choy-sum"],
      wed: ["garlic-herb-salmon", "garden-salad"],
      thu: ["celery-lily-shrimp", "chawanmushi-shrimp"],
      fri: ["salt-grilled-mackerel", "miso-tofu-soup"],
      sat: ["avocado-egg-salad", "poached-chicken"],
      sun: ["steamed-fish", "lemon-broccoli"],
    },
  },
  {
    id: "weight-control-week",
    seriesLabel: "控体重均衡轻食",
    title: "稳体重 · 吃饱不发胖均衡周",
    desc: "优质蛋白 + 高纤维蔬菜 + 温和主食，工作日轻松坚持不挨饿",
    plan: {
      mon: ["scrambled-egg-shrimp", "bok-choy"],
      tue: ["lemon-pan-chicken", "lemon-broccoli"],
      wed: ["cold-tofu-hiyayakko", "oyakodon"],
      thu: ["pan-seared-cod", "cucumber-salad"],
      fri: ["garlic-broccoli-shrimp", "seaweed-egg-soup"],
      sat: ["avocado-egg-salad", "steamed-egg-custard"],
      sun: ["radish-meatball-soup", "mushroom-greens"],
    },
  },
  {
    id: "low-oil-week",
    seriesLabel: "少油清爽 · 零油烟",
    title: "租房单灶少油清爽周",
    desc: "蒸、灼、煮、冷拌为主，油烟极低、洗锅轻松，肠胃无负担",
    plan: {
      mon: ["poached-chicken", "blanched-choy-sum"],
      tue: ["steamed-fish", "cucumber-salad"],
      wed: ["cold-tofu-hiyayakko", "miso-tofu-soup"],
      thu: ["cold-shredded-chicken", "tomato-tofu-soup"],
      fri: ["chawanmushi-shrimp", "sesame-cabbage"],
      sat: ["gyudon-beef-bowl", "lemon-broccoli"],
      sun: ["steamed-egg-custard", "carrot-corn-soup"],
    },
  },
  {
    id: "chinese-home-week",
    seriesLabel: "中餐经典下饭",
    title: "地道中餐家常下饭周",
    desc: "37 道中餐里精选国民下饭菜，一荤一素有菜有汤，天天吃不腻",
    plan: {
      mon: ["green-pepper-pork", "blanched-choy-sum"],
      tue: ["tomato-eggs", "scallion-braised-tofu"],
      wed: ["cola-chicken-wings", "garlic-cabbage"],
      thu: ["braised-eggplant-mince", "seaweed-egg-soup"],
      fri: ["scrambled-egg-shrimp", "hot-sour-shredded-potatoes"],
      sat: ["gongbao-chicken", "tomato-tofu-soup"],
      sun: ["mapo-tofu", "radish-meatball-soup"],
    },
  },
  {
    id: "japanese-western-week",
    seriesLabel: "日西风味轮换",
    title: "西餐轻料理 × 日餐定食周",
    desc: "咖喱鸡、牛丼、三文鱼、照烧鸡腿与意面交替，在家吃出小馆感",
    plan: {
      mon: ["gyudon-beef-bowl", "miso-tofu-soup"],
      tue: ["garlic-herb-salmon", "butter-spinach"],
      wed: ["teriyaki-chicken", "cold-tofu-hiyayakko"],
      thu: ["tomato-pasta", "garden-salad"],
      fri: ["salt-grilled-mackerel", "chawanmushi-shrimp"],
      sat: ["japanese-curry-chicken", "tamagoyaki"],
      sun: ["nikujaga", "mushroom-milk-soup"],
    },
  },
  {
    id: "workday-fast-week",
    seriesLabel: "打工人 18 分钟快手",
    title: "下班 18 分钟快手周",
    desc: "工作日每顿 15–18 分钟搞定，周末用咖喱鸡和可乐鸡翅犒劳自己",
    plan: {
      mon: ["tomato-eggs", "blanched-choy-sum"],
      tue: ["gyudon-beef-bowl", "miso-tofu-soup"],
      wed: ["scrambled-egg-shrimp", "bok-choy"],
      thu: ["ginger-pork", "cucumber-salad"],
      fri: ["green-pepper-pork", "seaweed-egg-soup"],
      sat: ["cola-chicken-wings", "garlic-cabbage"],
      sun: ["japanese-curry-chicken", "cold-tofu-hiyayakko"],
    },
  },
];
