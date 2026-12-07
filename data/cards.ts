import type { Card, CardType } from "@/lib/types";

export const cardGroups = {
  heat: { title: "火候判断", icon: "flame", theme: "rose" },
  seasoning: { title: "调味公式", icon: "utensils", theme: "amber" },
  substitution: { title: "替代食材", icon: "swap", theme: "sage" },
} as const satisfies Record<CardType, { title: string; icon: string; theme: string }>;

export const cards = [
  { id: "oil", type: "heat", title: "油能铺开，且没有烟", content: "薄油在锅上容易流动，表面可能出现轻微波纹。不同锅具和油品的表现不同。", action: "先备好滤干的菜。油冒烟马上关火等冷却，别用水滴试油温。" },
  { id: "wok-aroma", type: "heat", title: "锅气 · 闻焦香，看浅金边", content: "略带焦香、边缘浅金，可作为快炒风味的观察信号。家用炉灶用少量、沥干的食材分批炒就能练习。", action: "闻到刺鼻焦味或看到冒烟，关火让锅冷却。避免长时间空烧、追求明火。" },
  { id: "color", type: "heat", title: "青菜颜色和软度一起看", content: "青菜受热后常变亮，叶片变软，梗边略透明。只看颜色容易忽略厚梗。", action: "检查最厚的梗是否脆嫩。肉类用食品温度计核对最厚处。" },
  { id: "sound", type: "heat", title: "从滋滋声判断下料量", content: "下少量干料时听得到平稳滋滋声；拥挤出水时常转为咕嘟声。", action: "下次减小单批份量、充分沥水。油飞溅厉害时先关火。" },
  { id: "savory", type: "seasoning", title: "咸鲜 · 生抽加一点水", content: "约 250 g 食材，从 1 茶匙生抽和 2 茶匙饮用水起步。酱油已提供咸味。", action: "取熟菜小份尝过再决定是否补酱油，使用咸度不同的品牌时先减量。" },
  { id: "sweet-sour", type: "seasoning", title: "酸甜 · 醋 2、糖 1", content: "约 250 g 食材，米醋 2 茶匙、糖 1 茶匙、生抽 1 茶匙、水 2 汤匙可作起点。", action: "先尝一勺，酸或甜一次只调一个。" },
  { id: "braise", type: "seasoning", title: "红烧 · 生抽 2、老抽 半", content: "约 250 g 食材，试从生抽 2 茶匙、老抽半茶匙、糖半茶匙起步。例用板豆腐加约 120 mL 水小火烧，按锅具调整。", action: "老抽用于上色也含盐。汤汁还流动时试味，避免收得太干。" },
  { id: "simple", type: "seasoning", title: "清炒 · 少油，盐分次", content: "约 250 g 菜，食用油 2 茶匙、细盐最多从 1/4 平茶匙起步。", action: "先放一半盐，翻匀再尝。用生抽替换盐时先减量。" },
  { id: "garlic", type: "substitution", title: "没有蒜，用葱白或姜丝", content: "2 瓣蒜可先试换 10 g 葱白，或用约 5 g 姜丝提供另一种香气。", action: "中小火短炒，闻香就加主料。" },
  { id: "vinegar", type: "substitution", title: "没有米醋，用白醋或柠檬", content: "用 1 茶匙白醋起步，或用约 2 茶匙现榨柠檬汁替换 2 茶匙米醋。品种差异会影响酸度。", action: "先加少量，关火后试味再补。" },
  { id: "protein", type: "substitution", title: "鸡腿肉和鸡胸肉互换", content: "去骨部位可等重替换，切成相近厚度。鸡胸较瘦，温度达到后即可盛出。", action: "两者都测最厚处中心至少 74°C。" },
  { id: "firm-tofu", type: "substitution", title: "没有板豆腐，用厚豆干", content: "200 g 厚豆干可替换约 250 g 板豆腐来煎。豆干更结实，部分产品已经调味。", action: "先看营养标签，现成豆干偏咸可省去加盐。" },
] satisfies Card[];
