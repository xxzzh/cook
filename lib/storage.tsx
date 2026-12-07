"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import type { Ingredient, Progress, Review, ShoppingItem } from "@/lib/types";

const storageKey = "zaotai-evolution.v1";

type KitchenState = {
  progress: Progress;
  reviews: Review[];
  shopping: ShoppingItem[];
};

const emptyProgress: Progress = { completedSkillIds: [], completedRecipeIds: [], updatedAt: null };
const initialState: KitchenState = { progress: emptyProgress, reviews: [], shopping: [] };
const serverSnapshot = { state: initialState, ready: false, error: "" };
let snapshot = serverSnapshot;
let cachedRaw: string | null | undefined;
const subscribers = new Set<() => void>();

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
    const progress = saved?.progress;
    const state: KitchenState = {
      progress: {
        completedSkillIds: stringIds(progress?.completedSkillIds),
        completedRecipeIds: stringIds(progress?.completedRecipeIds),
        updatedAt: typeof progress?.updatedAt === "string" ? progress.updatedAt : null,
      },
      reviews: Array.isArray(saved?.reviews) ? saved.reviews.filter(isReview) : [],
      shopping: Array.isArray(saved?.shopping) ? saved.shopping.filter(isShoppingItem) : [],
    };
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

function isReview(value: unknown): value is Review {
  if (!value || typeof value !== "object") return false;
  const review = value as Record<string, unknown>;
  return ["id", "date", "recipeId", "whatWentWell", "problem", "nextAction"].every((key) => typeof review[key] === "string")
    && Number.isFinite(Date.parse(review.date as string));
}

function isShoppingItem(value: unknown): value is ShoppingItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.name === "string" && typeof item.amount === "string" && typeof item.checked === "boolean"
    && (item.sourceRecipeId === undefined || typeof item.sourceRecipeId === "string");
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
      return { ...state, progress: { ...state.progress, [key]: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id], updatedAt: new Date().toISOString() } };
    });
  },
  resetProgress() {
    return update((state) => ({ ...state, progress: { ...emptyProgress, updatedAt: new Date().toISOString() } }));
  },
  saveReview(draft: Omit<Review, "id" | "date">) {
    return update((state) => ({ ...state, reviews: [{ ...draft, id: localId(), date: new Date().toISOString() }, ...state.reviews] }));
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
  toggleItem(id: string) {
    return update((state) => ({ ...state, shopping: state.shopping.map((item) => item.id === id ? { ...item, checked: !item.checked } : item) }));
  },
  removeItem(id: string) {
    return update((state) => ({ ...state, shopping: state.shopping.filter((item) => item.id !== id) }));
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
  return <KitchenContext.Provider value={{ ...current, ...actions }}>
    {current.error && <div className="storage-error" role="alert">{current.error}</div>}
    {children}
  </KitchenContext.Provider>;
}

export function useKitchen() {
  return useContext(KitchenContext);
}
