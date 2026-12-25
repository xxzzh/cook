import type { Stage } from "@/lib/types";

export type RecipeCollection = {
  id: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  description: string;
  theme: Stage["theme"];
  tips: string;
  recipeIds: readonly string[];
};

export const recipeCollections: readonly RecipeCollection[] = [
  {
    id: "workday-15m",
    title: "下班 15 分钟快手菜",
    subtitle: "洗切少、出锅快，工作日晚餐不用点外卖",
    eyebrow: "WEEKDAY EXPRESS",
    description:
      "精选备料简单、无需长时间炖煮的高频家常菜。下班进门 15–18 分钟就能端上热饭热菜，洗锅也很轻松。",
    theme: "rose",
    tips: "建议搭配：1 道快炒或蛋类主菜 + 1 碗 10 分钟快手汤（如紫菜蛋花汤或味噌豆腐汤）。",
    recipeIds: [
      "tomato-eggs",
      "scrambled-egg-shrimp",
      "gyudon-beef-bowl",
      "blanched-choy-sum",
      "bok-choy",
      "garlic-cabbage",
      "seaweed-egg-soup",
      "miso-tofu-soup",
      "tamagoyaki",
      "cheese-omelette",
      "butter-spinach",
      "tomato-cheese-toast",
      "scallion-oil-noodles",
      "cold-tofu-hiyayakko",
    ],
  },
  {
    id: "low-smoke",
    title: "租房单灶 · 少油烟清爽餐",
    subtitle: "白灼、清蒸、水煮、凉拌为主，不呛油烟不糊锅",
    eyebrow: "LOW-SMOKE STUDIO",
    description:
      "专为开放式小厨房、油烟机吸力有限或租房单电磁炉设计：用蒸、灼、炖、凉拌取代猛火爆炒，屋里干干净净也能吃得丰盛。",
    theme: "sage",
    tips: "单灶节奏技巧：先凉拌或备好蒸锅底料，主菜蒸煮时利用余热焯青菜或调淋汁。",
    recipeIds: [
      "blanched-choy-sum",
      "steamed-egg-custard",
      "chawanmushi-shrimp",
      "steamed-fish",
      "poached-chicken",
      "cold-shredded-chicken",
      "cold-tofu-hiyayakko",
      "avocado-egg-salad",
      "tomato-tofu-soup",
      "miso-tofu-soup",
      "cucumber-salad",
      "sesame-cabbage",
      "lemon-broccoli",
      "garden-salad",
      "apple-oatmeal",
    ],
  },
  {
    id: "high-protein",
    title: "高蛋白减脂轻食组合",
    subtitle: "鸡胸、鱼肉、豆腐与深绿蔬菜，少油饱腹不寡淡",
    eyebrow: "HIGH-PROTEIN LIGHT",
    description:
      "拒绝难以下咽的水煮鸡胸。用柠檬、黑胡椒、姜葱、蒜香和少油嫩煎把优质蛋白做得鲜嫩多汁，控油也能吃得很开心。",
    theme: "blue",
    tips: "控油小贴士：用 32 cm 铁锅时参考「润锅倒回法」，10–15 mL（2 茶匙–1 汤匙）油就足够嫩煎不粘。",
    recipeIds: [
      "garlic-herb-salmon",
      "salt-grilled-mackerel",
      "garlic-broccoli-shrimp",
      "celery-lily-shrimp",
      "cold-shredded-chicken",
      "avocado-egg-salad",
      "scrambled-egg-shrimp",
      "lemon-pan-chicken",
      "pan-seared-cod",
      "poached-chicken",
      "steamed-fish",
      "pepper-chicken",
      "pan-fried-tofu",
      "scallion-braised-tofu",
      "lemon-broccoli",
      "mushroom-broccoli",
      "garden-salad",
    ],
  },
  {
    id: "weekend-feast",
    title: "周末露一手 · 新手稳赢硬菜",
    subtitle: "朋友来做客或犒劳自己，卖相和味道都超有成就感",
    eyebrow: "WEEKEND SHOWSTOPPER",
    description:
      "稍微多花 10 分钟备料与收汁，就能端出比外卖更香的下饭硬菜。每道都拆好了火候观察信号，新手照着做也能稳稳出彩。",
    theme: "amber",
    tips: "招待客人建议：提前 15 分钟把调料碗和葱姜蒜全部备好，下锅后只需专注看火候收汁。",
    recipeIds: [
      "cola-chicken-wings",
      "green-pepper-pork",
      "braised-eggplant-mince",
      "japanese-curry-chicken",
      "gongbao-chicken",
      "mapo-tofu",
      "three-earth-vegetables",
      "teriyaki-chicken",
      "oyakodon",
      "ginger-pork",
      "nikujaga",
      "radish-meatball-soup",
      "tomato-pasta",
      "herbed-skillet-potatoes",
    ],
  },
];
