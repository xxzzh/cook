export type Stage = {
  id: string;
  title: string;
  level: number;
  goal: string;
  description: string;
  skillIds: readonly string[];
  theme: "rose" | "sage" | "amber" | "violet" | "blue";
};

export type Skill = {
  id: string;
  stageId: string;
  title: string;
  goal: string;
  why: string;
  prerequisites: readonly string[];
  drills: readonly string[];
  recipeIds: readonly string[];
  successCriteria: readonly string[];
  commonMistakes: readonly string[];
  safetyTips: readonly string[];
};

export type Ingredient = { name: string; amount: string };

export type RecipeStep = {
  text: string;
  successSignal: string;
  tip?: string;
  timerSeconds?: number;
};

export type Substitution = { original: string; replacement: string; adjustment: string };

export type RecipeCategoryId = "chinese" | "western" | "japanese";

export type RecipeCategory = {
  id: RecipeCategoryId;
  title: string;
  description: string;
  theme: Stage["theme"];
  coverRecipeId?: string;
};

export type Recipe = {
  id: string;
  categoryId: RecipeCategoryId;
  title: string;
  skillIds: readonly string[];
  timeMinutes: number;
  difficulty: "入门" | "基础" | "进阶";
  servings: number;
  tools: readonly string[];
  ingredients: readonly Ingredient[];
  steps: readonly RecipeStep[];
  donenessSignals: readonly string[];
  commonMistakes: readonly string[];
  substitutions: readonly Substitution[];
};

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type MealSlot = "breakfast" | "lunch" | "dinner";

export type WeeklyPlan = Record<DayKey, string[]>;

export type MealMember = {
  id: string;
  name: string;
  tone: number;
  seriesId: string;
  avoidances: DietaryAvoidId[];
  dailyKcalTarget: number;
};

export type PlannedMealEntry = {
  entryId: string;
  recipeId: string;
  eaters: string[];
  servings: number;
  updatedAt: number;
};

export type SharedDaySlots = Record<MealSlot, PlannedMealEntry[]>;

export type SharedWeeklySchedule = {
  members: MealMember[];
  days: Record<DayKey, SharedDaySlots>;
};

export type CookwareId = "wok-28" | "wok-32" | "wok-36" | "nonstick-pan" | "soup-pot";

export type KitchenToolId =
  | "steamer"
  | "thermometer"
  | "strainer"
  | "measuring-spoons"
  | "single-burner";

export type DietaryAvoidId =
  | "seafood"
  | "pork"
  | "beef"
  | "dairy"
  | "peanuts"
  | "spicy";

export type KitchenEquipment = {
  configured: boolean;
  cookware: CookwareId[];
  tools: KitchenToolId[];
  avoidances: DietaryAvoidId[];
  servingsScale: number;
};

export type CustomRecipeStep = {
  phase: string;
  text: string;
  successSignal: string;
  timerSeconds?: number;
};

export type CustomRecipe = {
  id: string;
  title: string;
  tag: string;
  timeMinutes: number;
  servings: number;
  notes: string;
  ingredients: Ingredient[];
  steps: CustomRecipeStep[];
  createdAt: string;
};

export type Progress = {
  completedSkillIds: string[];
  completedRecipeIds: string[];
  favoriteRecipeIds: string[];
  activityDates: string[];
  weeklyGoal: number;
  updatedAt: string | null;
};

export type Review = {
  id: string;
  date: string;
  recipeId: string;
  whatWentWell: string;
  problem: string;
  nextAction: string;
};

export type ShoppingItem = Ingredient & { id: string; checked: boolean; sourceRecipeId?: string };

export type DishRole = "荤菜" | "素菜" | "汤";

export type Challenge = {
  id: string;
  stageId: string;
  title: string;
  summary: string;
  cookingOrder: readonly string[];
  dishes: readonly { role: DishRole; recipeId: string }[];
  rubric: readonly { criterion: string; points: number; evidence: string }[];
  reviewQuestions: readonly string[];
};

export type CardType = "heat" | "seasoning" | "substitution";

export type Card = {
  id: string;
  type: CardType;
  title: string;
  content: string;
  action: string;
};
