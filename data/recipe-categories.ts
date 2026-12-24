import type { RecipeCategory } from "@/lib/types";

export const recipeCategories: readonly RecipeCategory[] = [
  {
    id: "chinese",
    title: "中国家常菜",
    description: "从白灼菜心、番茄炒蛋和清炒小白菜入门，再进阶麻婆豆腐、少油地三鲜与宫保鸡丁。",
    theme: "rose",
    coverRecipeId: "gongbao-chicken",
  },
  {
    id: "western",
    title: "西餐日常",
    description: "从芝士蛋卷、柠檬西兰花、田园沙拉到番茄意面、香煎鳕鱼与奶香蘑菇汤。",
    theme: "sage",
    coverRecipeId: "tomato-pasta",
  },
  {
    id: "japanese",
    title: "日餐（筹备中）",
    description: "规划玉子烧、味噌豆腐汤、照烧鸡腿饭等经典家常日料，将在后续更新中开放。",
    theme: "amber",
  },
];
