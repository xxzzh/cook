import type { Ingredient, RecipeStep, Substitution } from "@/lib/types";

export function ingredient(name: string, amount: string): Ingredient {
  return { name, amount };
}

export function step(text: string, successSignal: string, options: Pick<RecipeStep, "tip" | "timerSeconds"> = {}): RecipeStep {
  return { text, successSignal, ...options };
}

export function swap(original: string, replacement: string, adjustment: string): Substitution {
  return { original, replacement, adjustment };
}
