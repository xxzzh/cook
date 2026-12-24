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
    title: "日餐日常",
    description: "从玉子烧、味噌豆腐汤到照烧煎鸡腿、亲子丼、姜烧猪肉与土豆炖牛肉，温暖清爽又下饭。",
    theme: "amber",
    coverRecipeId: "teriyaki-chicken",
  },
];
