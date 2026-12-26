import { evaluateRecipeEquipment, getMatchedAvoidances } from "@/lib/equipment";
import { isCoreIngredient } from "@/lib/fridge";
import {
  filterCandidatesForOptions,
  inferMealRole,
  type PlannerSeriesId,
  type SmartPlannerCandidate,
} from "@/lib/meal-planner-engine";
import type { NutritionEstimate } from "@/lib/nutrition";
import type {
  DayKey,
  DietaryAvoidId,
  KitchenEquipment,
  MealMember,
  MealSlot,
  PlannedMealEntry,
  SharedDaySlots,
  SharedWeeklySchedule,
  WeeklyPlan,
} from "@/lib/types";

export const orderedDays: readonly DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export const mealSlots: readonly MealSlot[] = ["breakfast", "lunch", "dinner"];

export const mealSlotMeta: Record<MealSlot, { label: string; short: string; sub: string }> = {
  breakfast: { label: "早餐", short: "早", sub: "轻盈唤醒" },
  lunch: { label: "午餐", short: "午", sub: "午间充能" },
  dinner: { label: "晚餐", short: "晚", sub: "暖胃收尾" },
};

const MEMBER_ID_POOL = ["A", "B", "C", "D", "E", "F"] as const;

const breakfastFriendlyIds = new Set([
  "apple-oatmeal",
  "tomato-cheese-toast",
  "fried-egg",
  "scallion-egg",
  "cheese-omelette",
  "tamagoyaki",
  "steamed-egg-custard",
  "chawanmushi-shrimp",
  "avocado-egg-salad",
  "garden-salad",
  "cucumber-salad",
  "cold-tofu-hiyayakko",
  "miso-tofu-soup",
  "seaweed-egg-soup",
  "tomato-tofu-soup",
  "mushroom-milk-soup",
  "scallion-oil-noodles",
  "cold-shredded-chicken",
]);

export function createDefaultMembers(count = 2): MealMember[] {
  const safeCount = Math.min(MEMBER_ID_POOL.length, Math.max(1, Math.round(count)));
  const defaults: MealMember[] = [
    {
      id: "A",
      name: "成员 A",
      tone: 0,
      seriesId: "weight-control",
      avoidances: [],
      dailyKcalTarget: 1500,
    },
    {
      id: "B",
      name: "成员 B",
      tone: 1,
      seriesId: "chinese-home",
      avoidances: [],
      dailyKcalTarget: 1850,
    },
    {
      id: "C",
      name: "成员 C",
      tone: 2,
      seriesId: "balanced-all",
      avoidances: [],
      dailyKcalTarget: 1700,
    },
    {
      id: "D",
      name: "成员 D",
      tone: 3,
      seriesId: "low-oil",
      avoidances: [],
      dailyKcalTarget: 1600,
    },
    {
      id: "E",
      name: "成员 E",
      tone: 4,
      seriesId: "japanese-comfort",
      avoidances: [],
      dailyKcalTarget: 1750,
    },
    {
      id: "F",
      name: "成员 F",
      tone: 5,
      seriesId: "western-daily",
      avoidances: [],
      dailyKcalTarget: 1750,
    },
  ];
  return defaults.slice(0, safeCount).map((m) => ({ ...m, avoidances: [...m.avoidances] }));
}

export function createNextMember(existing: readonly MealMember[]): MealMember | null {
  const used = new Set(existing.map((m) => m.id));
  const nextId = MEMBER_ID_POOL.find((id) => !used.has(id));
  if (!nextId) return null;
  const idx = MEMBER_ID_POOL.indexOf(nextId);
  return {
    id: nextId,
    name: `成员 ${nextId}`,
    tone: idx % 6,
    seriesId: "balanced-all",
    avoidances: [],
    dailyKcalTarget: 1700,
  };
}

export function createEmptySharedDays(): Record<DayKey, SharedDaySlots> {
  const days = {} as Record<DayKey, SharedDaySlots>;
  for (const day of orderedDays) {
    days[day] = { breakfast: [], lunch: [], dinner: [] };
  }
  return days;
}

export function createEmptySharedSchedule(memberCount = 2): SharedWeeklySchedule {
  return {
    members: createDefaultMembers(memberCount),
    days: createEmptySharedDays(),
  };
}

function makeEntryId(day: DayKey, slot: MealSlot, recipeId: string, salt = 0): string {
  return `${day}-${slot}-${recipeId}-${Date.now().toString(36)}-${salt}`;
}

export function sortEatersByMembers(eaters: readonly string[], members: readonly MealMember[]): string[] {
  const order = new Map(members.map((m, idx) => [m.id, idx]));
  return [...new Set(eaters.filter((id) => order.has(id)))].sort(
    (a, b) => (order.get(a) ?? 99) - (order.get(b) ?? 99),
  );
}

/**
 * Migrate legacy WeeklyPlan (day -> recipeId[]) into SharedWeeklySchedule cleanly
 * without losing any user-planned dishes.
 */
export function migrateWeeklyPlanToShared(
  plan: WeeklyPlan,
  members: readonly MealMember[] = createDefaultMembers(2),
): SharedWeeklySchedule {
  const days = createEmptySharedDays();
  const allIds = members.map((m) => m.id);
  const defaultServings = Math.max(1, allIds.length);
  const now = Date.now();

  for (const day of orderedDays) {
    const ids = plan[day] ?? [];
    ids.forEach((recipeId, idx) => {
      let slot: MealSlot = "dinner";
      if (ids.length >= 3 && idx === 0 && breakfastFriendlyIds.has(recipeId)) {
        slot = "breakfast";
      } else if (ids.length >= 2 && idx === 0) {
        slot = "lunch";
      } else {
        slot = "dinner";
      }
      days[day][slot].push({
        entryId: `${day}-${slot}-${recipeId}-m${idx}`,
        recipeId,
        eaters: [...allIds],
        servings: defaultServings,
        updatedAt: now,
      });
    });
  }

  return {
    members: members.map((m) => ({ ...m, avoidances: [...m.avoidances] })),
    days,
  };
}

export function flattenSharedScheduleToWeeklyPlan(schedule: SharedWeeklySchedule): WeeklyPlan {
  const plan: WeeklyPlan = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
  for (const day of orderedDays) {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const slot of mealSlots) {
      for (const entry of schedule.days[day][slot]) {
        if (!seen.has(entry.recipeId)) {
          seen.add(entry.recipeId);
          list.push(entry.recipeId);
        }
      }
    }
    plan[day] = list;
  }
  return plan;
}

/**
 * Rule #1 (Auto-Merge Same Meal + Same Dish):
 * Adding the same recipe to the same (day, slot) merges eaters & updates servings automatically
 * instead of creating duplicate pans.
 */
export function addOrMergeScheduleEntry(
  schedule: SharedWeeklySchedule,
  day: DayKey,
  slot: MealSlot,
  recipeId: string,
  eaters: readonly string[],
): SharedWeeklySchedule {
  const cleanEaters = sortEatersByMembers(
    eaters.length > 0 ? eaters : schedule.members.map((m) => m.id),
    schedule.members,
  );
  if (cleanEaters.length === 0) return schedule;

  const list = schedule.days[day][slot];
  const existingIdx = list.findIndex((e) => e.recipeId === recipeId);
  const now = Date.now();

  let nextList: PlannedMealEntry[];
  if (existingIdx >= 0) {
    const existing = list[existingIdx];
    const mergedEaters = sortEatersByMembers([...existing.eaters, ...cleanEaters], schedule.members);
    nextList = list.map((item, idx) =>
      idx === existingIdx
        ? {
            ...item,
            eaters: mergedEaters,
            servings: Math.max(mergedEaters.length, item.servings === item.eaters.length ? mergedEaters.length : item.servings),
            updatedAt: now,
          }
        : item,
    );
  } else {
    nextList = [
      ...list,
      {
        entryId: makeEntryId(day, slot, recipeId, list.length),
        recipeId,
        eaters: cleanEaters,
        servings: cleanEaters.length,
        updatedAt: now,
      },
    ];
  }

  return {
    ...schedule,
    days: {
      ...schedule.days,
      [day]: {
        ...schedule.days[day],
        [slot]: nextList,
      },
    },
  };
}

export function toggleEntryEater(
  schedule: SharedWeeklySchedule,
  day: DayKey,
  slot: MealSlot,
  entryId: string,
  memberId: string,
): SharedWeeklySchedule {
  const list = schedule.days[day][slot];
  const now = Date.now();
  const nextList: PlannedMealEntry[] = [];

  for (const item of list) {
    if (item.entryId !== entryId) {
      nextList.push(item);
      continue;
    }
    const has = item.eaters.includes(memberId);
    const nextEaters = has
      ? item.eaters.filter((id) => id !== memberId)
      : sortEatersByMembers([...item.eaters, memberId], schedule.members);
    if (nextEaters.length === 0) {
      // Removing the last eater removes the entry cleanly
      continue;
    }
    nextList.push({
      ...item,
      eaters: nextEaters,
      servings: nextEaters.length,
      updatedAt: now,
    });
  }

  return {
    ...schedule,
    days: {
      ...schedule.days,
      [day]: {
        ...schedule.days[day],
        [slot]: nextList,
      },
    },
  };
}

export function setEntryEaters(
  schedule: SharedWeeklySchedule,
  day: DayKey,
  slot: MealSlot,
  entryId: string,
  nextEatersInput: readonly string[],
): SharedWeeklySchedule {
  const nextEaters = sortEatersByMembers(nextEatersInput, schedule.members);
  if (nextEaters.length === 0) {
    return removeScheduleEntry(schedule, day, slot, entryId);
  }
  const now = Date.now();
  const nextList = schedule.days[day][slot].map((item) =>
    item.entryId === entryId
      ? { ...item, eaters: nextEaters, servings: nextEaters.length, updatedAt: now }
      : item,
  );
  return {
    ...schedule,
    days: {
      ...schedule.days,
      [day]: { ...schedule.days[day], [slot]: nextList },
    },
  };
}

export function adjustEntryServings(
  schedule: SharedWeeklySchedule,
  day: DayKey,
  slot: MealSlot,
  entryId: string,
  servings: number,
): SharedWeeklySchedule {
  const clamped = Math.min(12, Math.max(1, Math.round(servings)));
  const now = Date.now();
  const nextList = schedule.days[day][slot].map((item) =>
    item.entryId === entryId ? { ...item, servings: clamped, updatedAt: now } : item,
  );
  return {
    ...schedule,
    days: {
      ...schedule.days,
      [day]: { ...schedule.days[day], [slot]: nextList },
    },
  };
}

export function replaceScheduleEntry(
  schedule: SharedWeeklySchedule,
  day: DayKey,
  slot: MealSlot,
  entryId: string,
  newRecipeId: string,
): SharedWeeklySchedule {
  const list = schedule.days[day][slot];
  const target = list.find((e) => e.entryId === entryId);
  if (!target) return schedule;
  const now = Date.now();

  // If newRecipeId already exists in another entry in the same (day, slot), merge them cleanly!
  const dup = list.find((e) => e.entryId !== entryId && e.recipeId === newRecipeId);
  let nextList: PlannedMealEntry[];
  if (dup) {
    const mergedEaters = sortEatersByMembers([...dup.eaters, ...target.eaters], schedule.members);
    nextList = list
      .filter((e) => e.entryId !== entryId)
      .map((e) =>
        e.entryId === dup.entryId
          ? { ...e, eaters: mergedEaters, servings: mergedEaters.length, updatedAt: now }
          : e,
      );
  } else {
    nextList = list.map((e) =>
      e.entryId === entryId ? { ...e, recipeId: newRecipeId, updatedAt: now } : e,
    );
  }

  return {
    ...schedule,
    days: {
      ...schedule.days,
      [day]: { ...schedule.days[day], [slot]: nextList },
    },
  };
}

export function removeScheduleEntry(
  schedule: SharedWeeklySchedule,
  day: DayKey,
  slot: MealSlot,
  entryId: string,
): SharedWeeklySchedule {
  return {
    ...schedule,
    days: {
      ...schedule.days,
      [day]: {
        ...schedule.days[day],
        [slot]: schedule.days[day][slot].filter((e) => e.entryId !== entryId),
      },
    },
  };
}

export function removeMemberFromSchedule(
  schedule: SharedWeeklySchedule,
  memberId: string,
): SharedWeeklySchedule {
  if (schedule.members.length <= 1) return schedule;
  const nextMembers = schedule.members.filter((m) => m.id !== memberId);
  const days = createEmptySharedDays();
  for (const day of orderedDays) {
    for (const slot of mealSlots) {
      days[day][slot] = schedule.days[day][slot]
        .map((entry) => {
          if (!entry.eaters.includes(memberId)) return entry;
          const nextEaters = entry.eaters.filter((id) => id !== memberId);
          return { ...entry, eaters: nextEaters, servings: Math.max(1, nextEaters.length) };
        })
        .filter((entry) => entry.eaters.length > 0);
    }
  }
  return { members: nextMembers, days };
}

/**
 * Rule #2 (Dynamic Avoidance Union + Shared Kitchen Equipment Check):
 * Only checks the avoidances of the members who ACTUALLY eat this entry.
 */
export type EntryConflictReport = {
  compatible: boolean;
  conflictingMembers: {
    memberId: string;
    memberName: string;
    matchedLabels: string[];
  }[];
  missingCookware: string[];
};

export function evaluateEntryConflicts(
  entry: PlannedMealEntry,
  candidate: SmartPlannerCandidate | undefined,
  members: readonly MealMember[],
  equipment: KitchenEquipment,
): EntryConflictReport {
  if (!candidate) {
    return { compatible: true, conflictingMembers: [], missingCookware: [] };
  }
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const conflictingMembers: EntryConflictReport["conflictingMembers"] = [];

  for (const eaterId of entry.eaters) {
    const member = memberMap.get(eaterId);
    if (!member || member.avoidances.length === 0) continue;
    const matched = getMatchedAvoidances(candidate, member.avoidances);
    if (matched.length > 0) {
      conflictingMembers.push({
        memberId: member.id,
        memberName: member.name,
        matchedLabels: matched,
      });
    }
  }

  const equipCheck =
    candidate.tools && candidate.tools.length > 0
      ? evaluateRecipeEquipment(
          { id: candidate.id, title: candidate.title, tools: candidate.tools },
          equipment,
        )
      : { compatible: true, missingRequired: [] };

  return {
    compatible: conflictingMembers.length === 0 && equipCheck.compatible,
    conflictingMembers,
    missingCookware: equipCheck.missingRequired,
  };
}

export function getUnionAvoidances(eaters: readonly string[], members: readonly MealMember[]): DietaryAvoidId[] {
  const set = new Set<DietaryAvoidId>();
  const map = new Map(members.map((m) => [m.id, m]));
  for (const id of eaters) {
    const m = map.get(id);
    if (m) m.avoidances.forEach((a) => set.add(a));
  }
  return [...set];
}

export type SharedPatternId =
  | "lunch-solo-dinner-shared"
  | "workday-split-weekend-shared"
  | "all-shared"
  | "all-solo";

export const sharedPatternOptions: readonly {
  id: SharedPatternId;
  title: string;
  desc: string;
}[] = [
  {
    id: "lunch-solo-dinner-shared",
    title: "早/午各自吃 · 晚餐全员合吃",
    desc: "白天按各自减脂/下饭偏好独立吃，晚上一起吃顿热乎合菜",
  },
  {
    id: "workday-split-weekend-shared",
    title: "工作日午各吃 · 周末全合吃",
    desc: "周一至周五白天各吃各的、晚上合吃；周六日午晚全员一起吃",
  },
  {
    id: "all-shared",
    title: "早/午/晚全员一起吃",
    desc: "三餐全部按全员忌口并集统一排菜，省火省锅最省事",
  },
  {
    id: "all-solo",
    title: "全部各自独立排餐",
    desc: "每位成员早/午/晚都按个人目标和忌口独立定制，绝不互相迁就",
  },
];

export type SharedGenerateOptions = {
  pattern: SharedPatternId;
  includeBreakfast: boolean;
  dinnerSharedDishes: 1 | 2 | 3;
  equipment: KitchenEquipment;
  onlyDoableWithEquipment: boolean;
  minimizeWaste: boolean;
  seed: number;
};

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

function getFreshIngredients(recipe: SmartPlannerCandidate): string[] {
  return recipe.ingredientNames
    .map((n) => n.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim())
    .filter((n) => n.length > 0 && isCoreIngredient(n));
}

function pickCandidate(
  pool: readonly SmartPlannerCandidate[],
  usedGlobal: Set<string>,
  usedToday: Set<string>,
  recentFresh: Set<string>,
  minimizeWaste: boolean,
): SmartPlannerCandidate | null {
  const fresh = pool.filter((c) => !usedGlobal.has(c.id) && !usedToday.has(c.id));
  const fallback = fresh.length > 0 ? fresh : pool.filter((c) => !usedToday.has(c.id));
  const finalPool = fallback.length > 0 ? fallback : pool;
  if (finalPool.length === 0) return null;
  if (!minimizeWaste || recentFresh.size === 0) return finalPool[0];

  let best = finalPool[0];
  let bestOverlap = -1;
  for (const cand of finalPool.slice(0, 14)) {
    const overlap = getFreshIngredients(cand).filter((i) => recentFresh.has(i)).length;
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      best = cand;
    }
  }
  return best;
}

function filterPoolForEaters(
  allCandidates: readonly SmartPlannerCandidate[],
  members: readonly MealMember[],
  eaters: readonly string[],
  seriesId: PlannerSeriesId,
  equipment: KitchenEquipment,
  onlyDoableWithEquipment: boolean,
  slot: MealSlot,
): SmartPlannerCandidate[] {
  const unionAvoids = getUnionAvoidances(eaters, members);
  const safeAll = allCandidates.filter((c) => {
    if (
      onlyDoableWithEquipment &&
      c.tools &&
      c.tools.length > 0 &&
      !evaluateRecipeEquipment({ id: c.id, title: c.title, tools: c.tools }, equipment).compatible
    ) {
      return false;
    }
    if (unionAvoids.length > 0 && getMatchedAvoidances(c, unionAvoids).length > 0) {
      return false;
    }
    return true;
  });

  if (slot === "breakfast") {
    const bf = safeAll.filter((c) => breakfastFriendlyIds.has(c.id));
    return bf.length >= 3 ? bf : safeAll.filter((c) => c.timeMinutes <= 16);
  }

  const seriesMatched = filterCandidatesForOptions(safeAll, {
    seriesId,
    cuisineFilter: "all",
    dishesPerDay: 2,
    maxTimeMinutes: 0,
    avoidSpicy: false,
    includeCustom: true,
    seed: 1,
    equipment,
    onlyDoableWithEquipment,
    avoidances: unionAvoids,
  });

  return seriesMatched.length >= 4 ? seriesMatched : safeAll;
}

function isSlotShared(pattern: SharedPatternId, day: DayKey, slot: MealSlot, memberCount: number): boolean {
  if (memberCount <= 1) return true;
  const isWeekend = day === "sat" || day === "sun";
  switch (pattern) {
    case "all-shared":
      return true;
    case "all-solo":
      return false;
    case "workday-split-weekend-shared":
      if (isWeekend) return slot !== "breakfast";
      return slot === "dinner";
    case "lunch-solo-dinner-shared":
    default:
      return slot === "dinner";
  }
}

export function generateSharedWeeklySchedule(
  allCandidates: readonly SmartPlannerCandidate[],
  members: readonly MealMember[],
  options: SharedGenerateOptions,
): SharedWeeklySchedule {
  const activeMembers = members.length > 0 ? members : createDefaultMembers(1);
  const allMemberIds = activeMembers.map((m) => m.id);
  const days = createEmptySharedDays();
  const usedGlobal = new Set<string>();
  const now = Date.now();
  let prevDayFresh = new Set<string>();

  for (let dIdx = 0; dIdx < orderedDays.length; dIdx++) {
    const day = orderedDays[dIdx];
    const usedToday = new Set<string>();
    const todayFresh = new Set<string>();
    const activeSlots: MealSlot[] = options.includeBreakfast
      ? ["breakfast", "lunch", "dinner"]
      : ["lunch", "dinner"];

    for (const slot of activeSlots) {
      const shared = isSlotShared(options.pattern, day, slot, activeMembers.length);

      if (shared) {
        const pool = deterministicShuffle(
          filterPoolForEaters(
            allCandidates,
            activeMembers,
            allMemberIds,
            (activeMembers[0]?.seriesId as PlannerSeriesId) || "balanced-all",
            options.equipment,
            options.onlyDoableWithEquipment,
            slot,
          ),
          options.seed * 19 + dIdx * 7 + mealSlots.indexOf(slot) + 3,
        );
        const count = slot === "breakfast" ? 1 : slot === "lunch" ? 1 : options.dinnerSharedDishes;
        const mains = pool.filter((r) => {
          const role = inferMealRole(r);
          return role === "main" || role === "staple";
        });
        const sides = pool.filter((r) => {
          const role = inferMealRole(r);
          return role === "veggie" || role === "soup";
        });

        for (let i = 0; i < count; i++) {
          const preferredPool =
            count >= 2 && i === 0 && mains.length > 0
              ? mains
              : count >= 2 && i >= 1 && sides.length > 0
                ? sides
                : pool;
          const picked =
            pickCandidate(preferredPool, usedGlobal, usedToday, prevDayFresh, options.minimizeWaste) ??
            pickCandidate(pool, usedGlobal, usedToday, prevDayFresh, options.minimizeWaste);
          if (!picked) continue;
          usedGlobal.add(picked.id);
          usedToday.add(picked.id);
          getFreshIngredients(picked).forEach((ing) => todayFresh.add(ing));
          days[day][slot].push({
            entryId: `${day}-${slot}-${picked.id}-${i}`,
            recipeId: picked.id,
            eaters: [...allMemberIds],
            servings: allMemberIds.length,
            updatedAt: now,
          });
        }
      } else {
        // Solo mode for this slot: pick 1 tailored dish per member (and auto-merge if two pick the same!)
        for (let mIdx = 0; mIdx < activeMembers.length; mIdx++) {
          const member = activeMembers[mIdx];
          const pool = deterministicShuffle(
            filterPoolForEaters(
              allCandidates,
              activeMembers,
              [member.id],
              (member.seriesId as PlannerSeriesId) || "balanced-all",
              options.equipment,
              options.onlyDoableWithEquipment,
              slot,
            ),
            options.seed * 31 + dIdx * 13 + mIdx * 5 + mealSlots.indexOf(slot) + 11,
          );
          const picked = pickCandidate(pool, usedGlobal, usedToday, prevDayFresh, options.minimizeWaste);
          if (!picked) continue;
          usedGlobal.add(picked.id);
          usedToday.add(picked.id);
          getFreshIngredients(picked).forEach((ing) => todayFresh.add(ing));

          const dup = days[day][slot].find((e) => e.recipeId === picked.id);
          if (dup) {
            dup.eaters = sortEatersByMembers([...dup.eaters, member.id], activeMembers);
            dup.servings = dup.eaters.length;
          } else {
            days[day][slot].push({
              entryId: `${day}-${slot}-${picked.id}-${member.id}`,
              recipeId: picked.id,
              eaters: [member.id],
              servings: 1,
              updatedAt: now,
            });
          }
        }
      }
    }

    prevDayFresh = todayFresh;
  }

  return {
    members: activeMembers.map((m) => ({ ...m, avoidances: [...m.avoidances] })),
    days,
  };
}

export function rerollSharedDay(
  day: DayKey,
  currentSchedule: SharedWeeklySchedule,
  allCandidates: readonly SmartPlannerCandidate[],
  options: SharedGenerateOptions,
): SharedWeeklySchedule {
  const generated = generateSharedWeeklySchedule(allCandidates, currentSchedule.members, {
    ...options,
    seed: options.seed + orderedDays.indexOf(day) * 17 + 5,
  });
  return {
    ...currentSchedule,
    days: {
      ...currentSchedule.days,
      [day]: generated.days[day],
    },
  };
}

export type MemberDayNutrition = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  dishCount: number;
};

export type MemberWeeklyNutrition = {
  memberId: string;
  memberName: string;
  tone: number;
  dailyKcalTarget: number;
  totalKcal: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  activeDays: number;
  avgDailyKcal: number;
  avgDailyProtein: number;
  avgDailyCarbs: number;
  avgDailyFat: number;
  byDay: Record<DayKey, MemberDayNutrition>;
};

export type SharedNutritionSummary = {
  totalEntries: number;
  totalServings: number;
  conflictCount: number;
  byMember: MemberWeeklyNutrition[];
  uniqueFreshCount: number;
  reusedIngredients: string[];
  reuseRatePercent: number;
};

export function computeSharedNutritionSummary(
  schedule: SharedWeeklySchedule,
  nutritionMap: Map<string, NutritionEstimate>,
  candidateMap: Map<string, SmartPlannerCandidate>,
  equipment: KitchenEquipment,
): SharedNutritionSummary {
  const memberStats = new Map<string, MemberWeeklyNutrition>();
  for (const m of schedule.members) {
    const byDay = {} as Record<DayKey, MemberDayNutrition>;
    for (const day of orderedDays) {
      byDay[day] = { kcal: 0, protein: 0, carbs: 0, fat: 0, dishCount: 0 };
    }
    memberStats.set(m.id, {
      memberId: m.id,
      memberName: m.name,
      tone: m.tone,
      dailyKcalTarget: m.dailyKcalTarget,
      totalKcal: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFat: 0,
      activeDays: 0,
      avgDailyKcal: 0,
      avgDailyProtein: 0,
      avgDailyCarbs: 0,
      avgDailyFat: 0,
      byDay,
    });
  }

  let totalEntries = 0;
  let totalServings = 0;
  let conflictCount = 0;
  const freshCounts = new Map<string, number>();

  for (const day of orderedDays) {
    for (const slot of mealSlots) {
      for (const entry of schedule.days[day][slot]) {
        totalEntries++;
        totalServings += entry.servings;

        const cand = candidateMap.get(entry.recipeId);
        if (!evaluateEntryConflicts(entry, cand, schedule.members, equipment).compatible) {
          conflictCount++;
        }

        if (cand) {
          const uniqueInDish = new Set(getFreshIngredients(cand));
          for (const ing of uniqueInDish) {
            freshCounts.set(ing, (freshCounts.get(ing) ?? 0) + 1);
          }
        }

        const nut = nutritionMap.get(entry.recipeId);
        if (!nut) continue;
        // Each eater consumes servings / eaters.length share (usually 1.0 serving)
        const perEaterMult = entry.eaters.length > 0 ? entry.servings / entry.eaters.length : 1;

        for (const eaterId of entry.eaters) {
          const stat = memberStats.get(eaterId);
          if (!stat) continue;
          const d = stat.byDay[day];
          d.kcal += nut.perServingKcal * perEaterMult;
          d.protein += nut.perServingProteinG * perEaterMult;
          d.carbs += nut.perServingCarbsG * perEaterMult;
          d.fat += nut.perServingFatG * perEaterMult;
          d.dishCount += 1;
        }
      }
    }
  }

  const byMember: MemberWeeklyNutrition[] = [];
  for (const m of schedule.members) {
    const stat = memberStats.get(m.id)!;
    for (const day of orderedDays) {
      const d = stat.byDay[day];
      d.kcal = Math.round(d.kcal);
      d.protein = Math.round(d.protein);
      d.carbs = Math.round(d.carbs);
      d.fat = Math.round(d.fat);
      stat.totalKcal += d.kcal;
      stat.totalProtein += d.protein;
      stat.totalCarbs += d.carbs;
      stat.totalFat += d.fat;
      if (d.dishCount > 0) stat.activeDays++;
    }
    stat.avgDailyKcal = stat.activeDays ? Math.round(stat.totalKcal / stat.activeDays) : 0;
    stat.avgDailyProtein = stat.activeDays ? Math.round(stat.totalProtein / stat.activeDays) : 0;
    stat.avgDailyCarbs = stat.activeDays ? Math.round(stat.totalCarbs / stat.activeDays) : 0;
    stat.avgDailyFat = stat.activeDays ? Math.round(stat.totalFat / stat.activeDays) : 0;
    byMember.push(stat);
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
    totalEntries,
    totalServings,
    conflictCount,
    byMember,
    uniqueFreshCount,
    reusedIngredients,
    reuseRatePercent,
  };
}

/**
 * Rule #5 (Conflict-Free 3-Way Schedule Merge for Zero-Backend QR/Link Sync):
 * - Non-overlapping solo dishes (e.g. A edited ["A"], B edited ["B"]) merge seamlessly without overwriting!
 * - Identical recipeIds in the same (day, slot) auto-merge eaters!
 * - Only genuinely diverging shared-eater slots produce an explicit ConflictItem for user resolution.
 */
export type ScheduleMergeConflict = {
  id: string;
  day: DayKey;
  slot: MealSlot;
  eatersKey: string;
  eaters: string[];
  localEntries: PlannedMealEntry[];
  incomingEntries: PlannedMealEntry[];
};

export type ScheduleMergeResult = {
  merged: SharedWeeklySchedule;
  autoMergedCount: number;
  conflicts: ScheduleMergeConflict[];
};

export function mergeSharedSchedules(
  local: SharedWeeklySchedule,
  incoming: SharedWeeklySchedule,
): ScheduleMergeResult {
  // Merge members union (preserving local customizations for matching IDs, adding any new members from incoming)
  const memberMap = new Map<string, MealMember>();
  for (const m of local.members) memberMap.set(m.id, { ...m, avoidances: [...m.avoidances] });
  for (const m of incoming.members) {
    if (!memberMap.has(m.id)) {
      memberMap.set(m.id, { ...m, avoidances: [...m.avoidances] });
    }
  }
  const mergedMembers = [...memberMap.values()].sort(
    (a, b) => MEMBER_ID_POOL.indexOf(a.id as (typeof MEMBER_ID_POOL)[number]) - MEMBER_ID_POOL.indexOf(b.id as (typeof MEMBER_ID_POOL)[number]),
  );

  const days = createEmptySharedDays();
  const conflicts: ScheduleMergeConflict[] = [];
  let autoMergedCount = 0;

  for (const day of orderedDays) {
    for (const slot of mealSlots) {
      const localList = local.days[day][slot];
      const incList = incoming.days[day][slot];

      const groupByEaters = (list: readonly PlannedMealEntry[]) => {
        const map = new Map<string, PlannedMealEntry[]>();
        for (const e of list) {
          const sorted = sortEatersByMembers(e.eaters, mergedMembers);
          const key = sorted.join("+");
          if (!map.has(key)) map.set(key, []);
          map.get(key)!.push({ ...e, eaters: sorted });
        }
        return map;
      };

      const localGroups = groupByEaters(localList);
      const incGroups = groupByEaters(incList);
      const allKeys = new Set([...localGroups.keys(), ...incGroups.keys()]);

      const slotResult: PlannedMealEntry[] = [];

      for (const key of allKeys) {
        const lEntries = localGroups.get(key) ?? [];
        const iEntries = incGroups.get(key) ?? [];

        if (lEntries.length === 0) {
          slotResult.push(...iEntries);
          autoMergedCount += iEntries.length;
          continue;
        }
        if (iEntries.length === 0) {
          slotResult.push(...lEntries);
          continue;
        }

        const lIds = lEntries.map((e) => e.recipeId).sort().join(",");
        const iIds = iEntries.map((e) => e.recipeId).sort().join(",");
        if (lIds === iIds) {
          slotResult.push(...lEntries);
          continue;
        }

        // Divergent dishes for the exact same eater group in the exact same (day, slot)
        // Default merged schedule keeps local until user resolves conflict
        slotResult.push(...lEntries);
        conflicts.push({
          id: `${day}-${slot}-${key}`,
          day,
          slot,
          eatersKey: key,
          eaters: key.split("+").filter(Boolean),
          localEntries: lEntries,
          incomingEntries: iEntries,
        });
      }

      // Deduplicate same recipeId within the same (day, slot) by merging eaters!
      const byRecipe = new Map<string, PlannedMealEntry>();
      for (const entry of slotResult) {
        const existing = byRecipe.get(entry.recipeId);
        if (existing) {
          const combinedEaters = sortEatersByMembers(
            [...existing.eaters, ...entry.eaters],
            mergedMembers,
          );
          existing.eaters = combinedEaters;
          existing.servings = combinedEaters.length;
        } else {
          byRecipe.set(entry.recipeId, { ...entry });
        }
      }
      days[day][slot] = [...byRecipe.values()];
    }
  }

  return {
    merged: { members: mergedMembers, days },
    autoMergedCount,
    conflicts,
  };
}

export function applyConflictResolution(
  schedule: SharedWeeklySchedule,
  conflict: ScheduleMergeConflict,
  choice: "keep-local" | "use-incoming" | "combine-both",
): SharedWeeklySchedule {
  if (choice === "keep-local") return schedule;
  const current = schedule.days[conflict.day][conflict.slot];
  const sameGroupIds = new Set(conflict.localEntries.map((e) => e.entryId));
  const others = current.filter((e) => !sameGroupIds.has(e.entryId));

  let nextList: PlannedMealEntry[];
  if (choice === "use-incoming") {
    nextList = [...others, ...conflict.incomingEntries];
  } else {
    // combine-both, deduplicating recipeIds
    const combined = [...others, ...conflict.localEntries];
    const existingIds = new Set(combined.map((e) => e.recipeId));
    for (const inc of conflict.incomingEntries) {
      if (!existingIds.has(inc.recipeId)) combined.push(inc);
    }
    nextList = combined;
  }

  return {
    ...schedule,
    days: {
      ...schedule.days,
      [conflict.day]: {
        ...schedule.days[conflict.day],
        [conflict.slot]: nextList,
      },
    },
  };
}
