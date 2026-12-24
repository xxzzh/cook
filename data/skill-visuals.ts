/**
 * 技能关卡练习清单的核验配图：
 * 去除同页重复配图与跨食材穿帮图，仅在最有教学价值的 1–2 个步骤展示准确配图。
 */
export const skillVerifiedVisuals: Record<string, Record<number, { illustration: string; caption: string }>> = {
  stove: {
    2: { illustration: "action-egg-edge", caption: "小火煎至蛋边定型可铲起，盛出前先关火。" },
  },
  tools: {
    0: { illustration: "action-soup-bubbles", caption: "选有充足余量的小汤锅，轻沸不易扑锅溢出。" },
  },
  measure: {
    0: { illustration: "action-measure", caption: "使用标准 5 mL 茶匙与 15 mL 汤匙，固体调料刮平最稳。" },
  },
  separate: {
    0: { illustration: "action-prep-zones", caption: "生肉区与熟食盘、熟食夹分开摆放，避免交叉污染。" },
    2: { illustration: "action-thermometer", caption: "用食品温度计从侧面测最厚处中心（禽肉 ≥74°C）。" },
  },
  cleanup: {
    1: { illustration: "action-leftovers", caption: "剩汤与剩菜及时分装浅保鲜盒，尽快放 4°C 以下冰箱冷藏。" },
  },
  knife: {
    2: { illustration: "action-slice", caption: "切面贴稳防滑砧板，扶菜指尖向内弯（猫爪手）切出匀片。" },
  },
  blanch: {
    2: { illustration: "action-lift-vegetables", caption: "水开后下西兰花，到点用长柄漏勺捞最大一朵检验梗的脆嫩度。" },
  },
  egg: {
    1: { illustration: "action-egg-edge", caption: "中小火等蛋白边缘与底面定型、锅铲能顺滑探入再翻面。" },
  },
  greens: {
    1: { illustration: "action-add-stems", caption: "先滑入较厚的菜梗翻炒，给菜梗留出提前受热时间。" },
    2: { illustration: "action-stir-greens", caption: "再下菜叶快翻至翠绿变软即出锅，锅底不积水。" },
  },
  preheat: {
    1: { illustration: "action-thin-oil", caption: "合适锅具短时预热后倒室温薄油，油易流动无烟即可下料。" },
  },
  aromatics: {
    1: { illustration: "action-warm-garlic", caption: "中小火翻动蒜片，颜色仍浅、刚闻到蒜香立刻下主料。" },
  },
  salt: {
    0: { illustration: "action-measure", caption: "预量 1/4 平茶匙（约 1.5 g）细盐并分成两小份。" },
    1: { illustration: "action-taste-salt", caption: "先放一半翻匀，用干净小勺盛一点熟菜放凉试味再决定是否补盐。" },
  },
  balance: {
    0: { illustration: "action-mix-sauce", caption: "提前把醋、糖、生抽与水按比例拌匀，每次只微调一种味道。" },
  },
  "stir-fry": {
    0: { illustration: "action-chicken-layer", caption: "肉片在锅底铺成单层并留空隙，锅小就分两批炒。" },
    2: { illustration: "action-thermometer", caption: "每批炒完测最厚肉块中心至少 74°C 再盛入干净碗。" },
  },
  "pan-fry": {
    0: { illustration: "action-dry-tofu", caption: "切片后用干厨房纸轻按吸干表面水分，不易溅油也更易结壳。" },
    2: { illustration: "action-tofu-crust", caption: "底面形成浅金薄壳且锅铲轻推松动后再翻面，整片不碎。" },
  },
  simmer: {
    2: { illustration: "action-simmer-meatballs", caption: "煮开后转持续冒小泡的微沸状态，汤清不溢、肉丸易熟透。" },
  },
  steam: {
    1: { illustration: "action-steamer-tools", caption: "水开上汽后再用干燥隔热手套与提盘夹放入耐热盘并开始计时。" },
  },
  prep: {
    1: { illustration: "action-egg-prep", caption: "把食材按先后顺序分碗摆好，生蛋与熟食盛盘分开。" },
  },
  sequence: {
    0: { illustration: "action-meal-table", caption: "单炉按「先汤、再荤、最后快炒素菜」排程，三道菜热乎同上桌。" },
  },
  reflect: {
    1: { illustration: "action-stir-greens", caption: "出锅前观察具体现象（如锅底出水量与菜叶色泽），先关火再写复盘。" },
  },
  iterate: {
    0: { illustration: "action-dry-tofu", caption: "保持锅具与食材厚度一致，控制变量只改一个动作。" },
    1: { illustration: "action-tofu-crust", caption: "记录下锅到轻推不粘的秒数，下次只微调翻面时机并对比完整片数。" },
  },
};
