import type { RecipeCategory } from "@/lib/types";

export const recipeCategories: readonly RecipeCategory[] = [
  { id: "chinese", title: "中国传统菜", description: "从清炒、白灼和蒸蛋入门，再练麻婆豆腐、地三鲜和宫保鸡丁。", theme: "rose", coverRecipeId: "gongbao-chicken" },
  { id: "western", title: "西餐", description: "从早餐、沙拉到意面和煎鸡排，用同一套火候与调味技巧。", theme: "sage", coverRecipeId: "tomato-pasta" },
  { id: "japanese", title: "日餐", description: "日餐菜谱会在后续更新中加入。", theme: "amber" },
];
