import type { CookwareId, DietaryAvoidId, KitchenEquipment, KitchenToolId } from "@/lib/types";

export const defaultEquipment: KitchenEquipment = {
  configured: false,
  cookware: ["wok-32", "soup-pot"],
  tools: ["strainer", "measuring-spoons"],
  avoidances: [],
  servingsScale: 2,
};

export const avoidanceCatalog: readonly {
  id: DietaryAvoidId;
  label: string;
  pattern: RegExp;
}[] = [
  { id: "seafood", label: "不吃海鲜（鱼/虾）", pattern: /鱼|虾|鳕|鲭|鲑|海米|木鱼花|蚝油|金枪鱼/ },
  { id: "pork", label: "不吃猪肉", pattern: /猪|排骨|培根|肉丸|里脊/ },
  { id: "beef", label: "不吃牛肉", pattern: /牛|肥牛|牛腩/ },
  { id: "dairy", label: "乳糖不耐（无奶/芝士/黄油）", pattern: /牛奶|奶油|芝士|奶酪|黄油|酸奶/ },
  { id: "peanuts", label: "花生 / 坚果过敏", pattern: /花生|坚果|腰果/ },
  { id: "spicy", label: "不吃辣", pattern: /豆瓣酱|干辣椒|花椒|辣椒|麻婆|酸辣/ },
];

export function getMatchedAvoidances(
  recipe: { title: string; ingredientNames: readonly string[] },
  avoidances: readonly DietaryAvoidId[] | undefined,
): string[] {
  if (!avoidances || avoidances.length === 0) return [];
  const text = `${recipe.title} ${recipe.ingredientNames.join(" ")}`;
  const hits: string[] = [];
  for (const id of avoidances) {
    const rule = avoidanceCatalog.find((item) => item.id === id);
    if (rule && rule.pattern.test(text)) {
      hits.push(rule.label);
    }
  }
  return hits;
}

export const cookwareCatalog: readonly {
  id: CookwareId;
  label: string;
  short: string;
  desc: string;
  oilHint?: string;
}[] = [
  {
    id: "wok-28",
    label: "28 cm 小铁锅",
    short: "小铁锅",
    desc: "适合 1–2 人小炒，弧底较浅、颠锅轻手",
    oilHint: "28 cm 小铁锅炒一盘菜推荐用油 10–12 mL（约 2 茶匙）",
  },
  {
    id: "wok-32",
    label: "32 cm 标准大铁锅",
    short: "标准大铁锅",
    desc: "最常见 2–3 人家常大锅，炒菜/焯水/炖煮都能胜任",
    oilHint: "32 cm 标准铁锅炒一盘菜推荐用油 12–15 mL（约 1 汤匙 / 掌心宽油面）",
  },
  {
    id: "wok-36",
    label: "36 cm 大圆底铁锅",
    short: "36cm 大铁锅",
    desc: "传统深圆底大炒锅，火力猛、适合 3–5 人一锅炒足",
    oilHint: "36 cm 大圆底铁锅推荐先用润锅倒回法，留油 15–20 mL 防粘",
  },
  {
    id: "nonstick-pan",
    label: "平底不粘锅",
    short: "平底锅",
    desc: "煎蛋、煎鱼、煎豆腐、西餐与日式玉子烧最稳不粘",
    oilHint: "平底不粘锅 10 mL（2 茶匙）薄油就能铺满锅底",
  },
  {
    id: "soup-pot",
    label: "汤锅 / 炖锅 / 奶锅",
    short: "汤锅炖锅",
    desc: "煮汤、煮面、焯水、咖喱与慢炖牛腩必备",
  },
];

export const toolCatalog: readonly {
  id: KitchenToolId;
  label: string;
  desc: string;
}[] = [
  { id: "steamer", label: "蒸锅 / 蒸屉", desc: "可做蒸水蛋、清蒸鱼片、日式茶碗蒸等零油烟蒸菜" },
  { id: "strainer", label: "长柄漏勺 / 沥水篮", desc: "焯水捞菜、控干水分防热油飞溅" },
  { id: "thermometer", label: "食品温度计", desc: "精准测鸡肉 74°C、鱼肉 63°C 中心熟度" },
  { id: "measuring-spoons", label: "量勺 / 厨房秤", desc: "精准换算茶匙 / 汤匙与克重" },
  { id: "single-burner", label: "租房单灶头", desc: "只有 1 个炉头或电磁炉，优先顺手单锅节奏" },
];

export const equipmentPresets: readonly {
  id: string;
  label: string;
  desc: string;
  cookware: CookwareId[];
  tools: KitchenToolId[];
}[] = [
  {
    id: "home-wok-full",
    label: "家用铁锅全配",
    desc: "32cm 大铁锅 + 汤锅 + 蒸锅 + 漏勺",
    cookware: ["wok-32", "soup-pot"],
    tools: ["steamer", "strainer", "measuring-spoons"],
  },
  {
    id: "nonstick-basic",
    label: "平底锅 + 汤锅（无蒸锅）",
    desc: "适合日常煎炒煮汤，自动避开蒸菜",
    cookware: ["nonstick-pan", "soup-pot"],
    tools: ["strainer", "measuring-spoons"],
  },
  {
    id: "big-wok-only",
    label: "一口 36cm 大铁锅打天下",
    desc: "仅大圆底铁锅 + 漏勺，无平底锅与蒸锅",
    cookware: ["wok-36"],
    tools: ["strainer"],
  },
  {
    id: "rental-single-pot",
    label: "租房单灶 · 仅汤锅/电煮锅",
    desc: "只推水煮、白灼、清汤、凉拌等免爆炒菜",
    cookware: ["soup-pot"],
    tools: ["strainer", "single-burner"],
  },
];

export type EquipmentCompatibility = {
  compatible: boolean;
  missingRequired: string[];
  tips: string[];
};

const delicatePanRecipes = new Set([
  "tamagoyaki",
  "cheese-omelette",
  "pan-seared-cod",
  "garlic-herb-salmon",
  "salt-grilled-mackerel",
  "scrambled-egg-shrimp",
  "pan-fried-tofu",
  "fried-egg",
  "scallion-egg",
]);

export function hasIronWok(equipment: KitchenEquipment): CookwareId | null {
  if (equipment.cookware.includes("wok-36")) return "wok-36";
  if (equipment.cookware.includes("wok-32")) return "wok-32";
  if (equipment.cookware.includes("wok-28")) return "wok-28";
  return null;
}

export function getWokOilAdvice(equipment: KitchenEquipment): string | null {
  const wok = hasIronWok(equipment);
  if (!wok) return null;
  return cookwareCatalog.find((c) => c.id === wok)?.oilHint ?? null;
}

export function summarizeEquipment(equipment: KitchenEquipment): string {
  const pots = equipment.cookware
    .map((id) => cookwareCatalog.find((c) => c.id === id)?.short)
    .filter(Boolean);
  const hasSteamer = equipment.tools.includes("steamer");
  const single = equipment.tools.includes("single-burner");
  const avoidCount = equipment.avoidances?.length ?? 0;
  const parts = [
    pots.length ? pots.join(" + ") : "未选锅具",
    hasSteamer ? "有蒸锅" : "无蒸锅",
    ...(single ? ["单灶头"] : []),
    ...(avoidCount > 0 ? [`${avoidCount} 项忌口`] : []),
  ];
  return parts.join(" · ");
}

export function evaluateRecipeEquipment(
  recipe: { id: string; title: string; tools: readonly string[] },
  equipment: KitchenEquipment,
): EquipmentCompatibility {
  const toolText = recipe.tools.join(" ");
  const hasAnyWok =
    equipment.cookware.includes("wok-28") ||
    equipment.cookware.includes("wok-32") ||
    equipment.cookware.includes("wok-36");
  const hasBigWok =
    equipment.cookware.includes("wok-32") || equipment.cookware.includes("wok-36");
  const hasNonstick = equipment.cookware.includes("nonstick-pan");
  const hasSoupPot = equipment.cookware.includes("soup-pot");
  const hasSteamer = equipment.tools.includes("steamer");

  const needsSteamer = /蒸锅|蒸屉/.test(toolText);
  const needsFryPan = /炒锅|平底锅|不粘锅/.test(toolText);
  const needsPot = /汤锅|炖锅/.test(toolText);
  const needsDeepStew = /炖锅/.test(toolText);

  const missingRequired: string[] = [];
  const tips: string[] = [];

  if (needsSteamer && !hasSteamer) {
    missingRequired.push("蒸锅 / 蒸屉");
  }

  if (needsFryPan && !hasAnyWok && !hasNonstick) {
    missingRequired.push("铁锅或平底锅");
  }

  if (needsDeepStew && !hasSoupPot && !hasBigWok) {
    missingRequired.push("炖锅 / 汤锅（或 32cm 以上大铁锅）");
  } else if (needsPot && !hasSoupPot && !hasBigWok) {
    missingRequired.push("汤锅（或 32cm 以上大铁锅）");
  }

  // Practical adaptation tips when compatible
  if (missingRequired.length === 0) {
    if (needsFryPan && hasAnyWok && !hasNonstick && delicatePanRecipes.has(recipe.id)) {
      tips.push("你使用铁锅：热锅先润油再倒回多余油（留薄油膜）转中小火煎，同样不粘不碎。");
    }
    if (needsPot && !hasSoupPot && hasBigWok) {
      tips.push("没有单独汤锅时，可直接用你的大铁锅烧水焯菜或煮汤。");
    }
    const oilAdvice = getWokOilAdvice(equipment);
    if (needsFryPan && oilAdvice) {
      tips.push(oilAdvice);
    }
    if (equipment.tools.includes("single-burner") && needsPot && needsFryPan) {
      tips.push("租房单灶提示：先焯水/煮面盛出沥干，擦干锅再炒，无需两口锅同时开火。");
    }
    if (!equipment.tools.includes("thermometer") && /食品温度计/.test(toolText)) {
      tips.push("手边无温度计时，请切开最厚肉块确认中心完全变白无粉红血丝再出锅。");
    }
  }

  return {
    compatible: missingRequired.length === 0,
    missingRequired,
    tips,
  };
}
