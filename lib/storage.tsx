"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { defaultEquipment } from "@/lib/equipment";
import type {
  CookwareId,
  CustomRecipe,
  DayKey,
  DietaryAvoidId,
  Ingredient,
  KitchenEquipment,
  KitchenToolId,
  Progress,
  Review,
  ShoppingItem,
  WeeklyPlan,
} from "@/lib/types";

const storageKey = "zaotai-evolution.v1";

export const dayKeys: readonly DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export type KitchenState = {
  progress: Progress;
  reviews: Review[];
  shopping: ShoppingItem[];
  weeklyPlan: WeeklyPlan;
  customRecipes: CustomRecipe[];
  equipment: KitchenEquipment;
};

const emptyProgress: Progress = {
  completedSkillIds: [],
  completedRecipeIds: [],
  favoriteRecipeIds: [],
  activityDates: [],
  weeklyGoal: 3,
  updatedAt: null,
};

const emptyWeeklyPlan: WeeklyPlan = {
  mon: [],
  tue: [],
  wed: [],
  thu: [],
  fri: [],
  sat: [],
  sun: [],
};

const initialState: KitchenState = {
  progress: emptyProgress,
  reviews: [],
  shopping: [],
  weeklyPlan: emptyWeeklyPlan,
  customRecipes: [],
  equipment: defaultEquipment,
};

const serverSnapshot = { state: initialState, ready: false, error: "" };
let snapshot = serverSnapshot;
let cachedRaw: string | null | undefined;
const subscribers = new Set<() => void>();

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function computeStreak(dates: readonly string[]): number {
  if (!dates.length) return 0;
  const set = new Set(dates);
  const cursor = new Date();
  if (!set.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let count = 0;
  while (set.has(localDateKey(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function countRecentDays(dates: readonly string[], windowDays = 7): number {
  if (!dates.length) return 0;
  const set = new Set(dates);
  let count = 0;
  const cursor = new Date();
  for (let offset = 0; offset < windowDays; offset++) {
    if (set.has(localDateKey(cursor))) count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function sanitizeWeeklyPlan(raw: unknown): WeeklyPlan {
  const result: WeeklyPlan = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
  if (!raw || typeof raw !== "object") return result;
  const obj = raw as Record<string, unknown>;
  for (const key of dayKeys) {
    result[key] = stringIds(obj[key]);
  }
  return result;
}

function isCustomRecipe(value: unknown): value is CustomRecipe {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.title === "string" &&
    typeof r.tag === "string" &&
    typeof r.timeMinutes === "number" &&
    typeof r.servings === "number" &&
    typeof r.notes === "string" &&
    typeof r.createdAt === "string" &&
    Array.isArray(r.ingredients) &&
    Array.isArray(r.steps)
  );
}

const validCookware = new Set<CookwareId>(["wok-28", "wok-32", "wok-36", "nonstick-pan", "soup-pot"]);
const validTools = new Set<KitchenToolId>(["steamer", "thermometer", "strainer", "measuring-spoons", "single-burner"]);
const validAvoidances = new Set<DietaryAvoidId>(["seafood", "pork", "beef", "dairy", "peanuts", "spicy"]);

function sanitizeEquipment(raw: unknown): KitchenEquipment {
  if (!raw || typeof raw !== "object") return defaultEquipment;
  const obj = raw as Record<string, unknown>;
  const cookware = Array.isArray(obj.cookware)
    ? [...new Set(obj.cookware.filter((c): c is CookwareId => typeof c === "string" && validCookware.has(c as CookwareId)))]
    : defaultEquipment.cookware;
  const tools = Array.isArray(obj.tools)
    ? [...new Set(obj.tools.filter((t): t is KitchenToolId => typeof t === "string" && validTools.has(t as KitchenToolId)))]
    : defaultEquipment.tools;
  const avoidances = Array.isArray(obj.avoidances)
    ? [
        ...new Set(
          obj.avoidances.filter((a): a is DietaryAvoidId => typeof a === "string" && validAvoidances.has(a as DietaryAvoidId)),
        ),
      ]
    : defaultEquipment.avoidances;
  const servingsScale =
    typeof obj.servingsScale === "number" && obj.servingsScale >= 1 && obj.servingsScale <= 6
      ? Math.round(obj.servingsScale)
      : 2;
  return {
    configured: Boolean(obj.configured),
    cookware,
    tools,
    avoidances,
    servingsScale,
  };
}

function sanitizeState(saved: Partial<KitchenState> | null | undefined): KitchenState {
  const progress = saved?.progress;
  const weeklyGoal =
    typeof progress?.weeklyGoal === "number" && progress.weeklyGoal >= 1 && progress.weeklyGoal <= 14
      ? Math.round(progress.weeklyGoal)
      : 3;
  return {
    progress: {
      completedSkillIds: stringIds(progress?.completedSkillIds),
      completedRecipeIds: stringIds(progress?.completedRecipeIds),
      favoriteRecipeIds: stringIds(progress?.favoriteRecipeIds),
      activityDates: stringIds(progress?.activityDates),
      weeklyGoal,
      updatedAt: typeof progress?.updatedAt === "string" ? progress.updatedAt : null,
    },
    reviews: Array.isArray(saved?.reviews) ? saved.reviews.filter(isReview) : [],
    shopping: Array.isArray(saved?.shopping) ? saved.shopping.filter(isShoppingItem) : [],
    weeklyPlan: sanitizeWeeklyPlan(saved?.weeklyPlan),
    customRecipes: Array.isArray(saved?.customRecipes) ? saved.customRecipes.filter(isCustomRecipe) : [],
    equipment: sanitizeEquipment(saved?.equipment),
  };
}

function readState(): KitchenState {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (snapshot.ready && cachedRaw === raw) return snapshot.state;
    cachedRaw = raw;
    if (!raw) {
      snapshot = { state: initialState, ready: true, error: "" };
      return initialState;
    }
    const saved = JSON.parse(raw) as Partial<KitchenState> | null;
    const state = sanitizeState(saved);
    snapshot = { state, ready: true, error: "" };
    return state;
  } catch {
    if (!snapshot.ready || !snapshot.error) {
      snapshot = { ...snapshot, ready: true, error: "无法读取本地记录。检查浏览器的存储权限。" };
    }
    return snapshot.state;
  }
}

function stringIds(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === "string"))] : [];
}

function withTodayActivity(dates: readonly string[]): string[] {
  const today = localDateKey();
  return dates.includes(today) ? [...dates] : [...dates, today].slice(-90);
}

function isReview(value: unknown): value is Review {
  if (!value || typeof value !== "object") return false;
  const review = value as Record<string, unknown>;
  return (
    ["id", "date", "recipeId", "whatWentWell", "problem", "nextAction"].every((key) => typeof review[key] === "string") &&
    Number.isFinite(Date.parse(review.date as string))
  );
}

function isShoppingItem(value: unknown): value is ShoppingItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.amount === "string" &&
    typeof item.checked === "boolean" &&
    (item.sourceRecipeId === undefined || typeof item.sourceRecipeId === "string")
  );
}

function notify() {
  subscribers.forEach((listener) => listener());
}

function handleStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) {
    readState();
    notify();
  }
}

function subscribe(listener: () => void) {
  if (subscribers.size === 0) window.addEventListener("storage", handleStorage);
  subscribers.add(listener);
  readState();
  return () => {
    subscribers.delete(listener);
    if (subscribers.size === 0) window.removeEventListener("storage", handleStorage);
  };
}

function update(transform: (state: KitchenState) => KitchenState) {
  const state = transform(readState());
  try {
    const raw = JSON.stringify(state);
    window.localStorage.setItem(storageKey, raw);
    cachedRaw = raw;
    snapshot = { state, ready: true, error: "" };
    notify();
    return true;
  } catch {
    snapshot = { ...snapshot, error: "记录未能保存。检查浏览器存储空间或权限后再试。" };
    notify();
    return false;
  }
}

const actions = {
  toggleCompletion(type: "skill" | "recipe", id: string) {
    const key = type === "skill" ? "completedSkillIds" : "completedRecipeIds";
    return update((state) => {
      const ids = state.progress[key];
      const adding = !ids.includes(id);
      return {
        ...state,
        progress: {
          ...state.progress,
          [key]: adding ? [...ids, id] : ids.filter((item) => item !== id),
          activityDates: adding ? withTodayActivity(state.progress.activityDates) : state.progress.activityDates,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  },
  toggleFavorite(recipeId: string) {
    return update((state) => {
      const ids = state.progress.favoriteRecipeIds;
      return {
        ...state,
        progress: {
          ...state.progress,
          favoriteRecipeIds: ids.includes(recipeId) ? ids.filter((item) => item !== recipeId) : [...ids, recipeId],
          updatedAt: new Date().toISOString(),
        },
      };
    });
  },
  setWeeklyGoal(goal: number) {
    const clamped = Math.min(14, Math.max(1, Math.round(goal)));
    return update((state) => ({
      ...state,
      progress: { ...state.progress, weeklyGoal: clamped, updatedAt: new Date().toISOString() },
    }));
  },
  resetProgress() {
    return update((state) => ({
      ...state,
      progress: {
        ...emptyProgress,
        favoriteRecipeIds: state.progress.favoriteRecipeIds,
        weeklyGoal: state.progress.weeklyGoal,
        updatedAt: new Date().toISOString(),
      },
    }));
  },
  addRecipeToDay(day: DayKey, recipeId: string) {
    return update((state) => {
      const current = state.weeklyPlan[day];
      if (current.includes(recipeId)) return state;
      return {
        ...state,
        weeklyPlan: { ...state.weeklyPlan, [day]: [...current, recipeId] },
      };
    });
  },
  removeRecipeFromDay(day: DayKey, recipeId: string) {
    return update((state) => ({
      ...state,
      weeklyPlan: {
        ...state.weeklyPlan,
        [day]: state.weeklyPlan[day].filter((id) => id !== recipeId),
      },
    }));
  },
  setWeeklyPlan(plan: WeeklyPlan) {
    return update((state) => ({
      ...state,
      weeklyPlan: sanitizeWeeklyPlan(plan),
    }));
  },
  clearWeeklyPlan() {
    return update((state) => ({ ...state, weeklyPlan: emptyWeeklyPlan }));
  },
  setEquipment(next: KitchenEquipment) {
    return update((state) => ({
      ...state,
      equipment: sanitizeEquipment({ ...next, configured: true }),
    }));
  },
  setServingsScale(servings: number) {
    const clamped = Math.min(6, Math.max(1, Math.round(servings)));
    return update((state) => ({
      ...state,
      equipment: { ...state.equipment, servingsScale: clamped },
    }));
  },
  saveCustomRecipe(draft: Omit<CustomRecipe, "id" | "createdAt"> & { id?: string }) {
    return update((state) => {
      if (draft.id) {
        return {
          ...state,
          customRecipes: state.customRecipes.map((r) =>
            r.id === draft.id ? { ...r, ...draft, id: r.id } : r,
          ),
        };
      }
      const created: CustomRecipe = {
        ...draft,
        id: `custom-${localId()}`,
        createdAt: new Date().toISOString(),
      };
      return {
        ...state,
        customRecipes: [created, ...state.customRecipes],
      };
    });
  },
  deleteCustomRecipe(id: string) {
    return update((state) => ({
      ...state,
      customRecipes: state.customRecipes.filter((r) => r.id !== id),
    }));
  },
  exportBackup(): string {
    const current = readState();
    return JSON.stringify(
      {
        app: "zaotai-evolution",
        version: 2,
        exportedAt: new Date().toISOString(),
        data: current,
      },
      null,
      2,
    );
  },
  importBackup(rawJson: string): { ok: boolean; message: string } {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      const payload =
        parsed && typeof parsed === "object" && "data" in parsed
          ? (parsed.data as Partial<KitchenState>)
          : (parsed as Partial<KitchenState>);
      if (!payload || typeof payload !== "object" || !payload.progress) {
        return { ok: false, message: "备份文件格式不正确，请选择从灶台进化导出的 JSON 文件。" };
      }
      const nextState = sanitizeState(payload);
      const saved = update(() => ({
        ...nextState,
        progress: { ...nextState.progress, updatedAt: new Date().toISOString() },
      }));
      if (!saved) {
        return { ok: false, message: "写入浏览器本地存储失败，请检查存储权限。" };
      }
      return {
        ok: true,
        message: `已恢复 ${nextState.progress.completedSkillIds.length} 个关卡、${nextState.progress.completedRecipeIds.length} 道菜谱、${nextState.customRecipes.length} 道私房菜与 ${nextState.reviews.length} 篇复盘。`,
      };
    } catch {
      return { ok: false, message: "无法解析 JSON 文件，请确认文件内容完整。" };
    }
  },
  saveReview(draft: Omit<Review, "id" | "date">) {
    return update((state) => ({
      ...state,
      progress: {
        ...state.progress,
        activityDates: withTodayActivity(state.progress.activityDates),
        updatedAt: new Date().toISOString(),
      },
      reviews: [{ ...draft, id: localId(), date: new Date().toISOString() }, ...state.reviews],
    }));
  },
  deleteReview(id: string) {
    return update((state) => ({ ...state, reviews: state.reviews.filter((review) => review.id !== id) }));
  },
  addIngredients(recipeId: string, ingredients: readonly Ingredient[]) {
    let added = 0;
    const saved = update((state) => {
      const all = new Map(state.shopping.map((item) => [item.id, item]));
      for (const ingredient of ingredients) {
        const id = JSON.stringify([recipeId, ingredient.name, ingredient.amount]);
        if (all.has(id)) continue;
        all.set(id, { ...ingredient, id, checked: false, sourceRecipeId: recipeId });
        added++;
      }
      return { ...state, shopping: [...all.values()] };
    });
    return saved ? added : null;
  },
  addCustomItem(name: string, amount: string) {
    const trimmedName = name.trim();
    const trimmedAmount = amount.trim() || "适量";
    if (!trimmedName) return false;
    return update((state) => ({
      ...state,
      shopping: [
        { id: `custom-${localId()}`, name: trimmedName, amount: trimmedAmount, checked: false },
        ...state.shopping,
      ],
    }));
  },
  toggleItem(id: string) {
    return update((state) => ({
      ...state,
      shopping: state.shopping.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)),
    }));
  },
  toggleItemsBatch(ids: readonly string[], checked: boolean) {
    const idSet = new Set(ids);
    return update((state) => ({
      ...state,
      shopping: state.shopping.map((item) => (idSet.has(item.id) ? { ...item, checked } : item)),
    }));
  },
  removeItem(id: string) {
    return update((state) => ({ ...state, shopping: state.shopping.filter((item) => item.id !== id) }));
  },
  removeItemsBatch(ids: readonly string[]) {
    const idSet = new Set(ids);
    return update((state) => ({ ...state, shopping: state.shopping.filter((item) => !idSet.has(item.id)) }));
  },
  clearChecked() {
    return update((state) => ({ ...state, shopping: state.shopping.filter((item) => !item.checked) }));
  },
};

function localId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const KitchenContext = createContext({ ...serverSnapshot, ...actions });

export function KitchenProvider({ children }: { children: ReactNode }) {
  const current = useSyncExternalStore(subscribe, () => snapshot, () => serverSnapshot);
  return (
    <KitchenContext.Provider value={{ ...current, ...actions }}>
      {current.error && (
        <div className="storage-error" role="alert">
          {current.error}
        </div>
      )}
      {children}
    </KitchenContext.Provider>
  );
}

export { actions as kitchenActions };

export function useKitchen() {
  return useContext(KitchenContext);
}

export function useKitchenReady(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => snapshot.ready,
    () => serverSnapshot.ready,
  );
}

export function useKitchenSelector<T>(selector: (state: KitchenState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(snapshot.state),
    () => selector(serverSnapshot.state),
  );
}
