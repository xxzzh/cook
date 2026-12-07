export const safetyLinks = {
  fire: { label: "基隆市消防局 · 油锅起火应对", href: "https://www.klfd.klcg.gov.tw/tw/klfd1/2024-317437.html" },
  handling: { label: "台湾食药署 · 食品中毒预防", href: "https://www.fda.gov.tw/tc/csmnewsContent.aspx?id=t624041&mid=267" },
  temperature: { label: "FoodSafety.gov · 最低安全中心温度", href: "https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures" },
  storage: { label: "FDA · 安全备餐与冷藏", href: "https://www.fda.gov/food/buy-store-serve-safe-food/safe-food-handling" },
  leftovers: { label: "USDA · 剩菜分装与冷藏", href: "https://ask.fsis.usda.gov/article/How-do-I-handle-leftovers-safely" },
};

export const safetyTopics = [
  { id: "oil-fire", title: "油锅起火", icon: "flame", detail: "火只在锅内，而且能安全靠近时，从侧面滑盖合适的金属锅盖，安全关掉热源，等锅完全冷却再揭盖。切勿泼水、端锅或用面粉灭火。火势蔓延、有浓烟或无法安全靠近时，立刻撤离，离开后拨打当地消防电话（台湾 119）。", sources: [safetyLinks.fire] },
  { id: "heat-protection", title: "开火、防油溅与防烫", icon: "shield", detail: "开火前擦干锅和食材表面的水，让锅柄朝内且远离其他炉头。少量下料，用锅铲贴近锅面送入。油冒烟就关火并等它冷却，勿加水或继续下料。用干燥隔热手套取热锅，揭盖时让蒸汽朝远离脸和手的方向散出。人离开就关火。", sources: [safetyLinks.fire] },
  { id: "knife-care", title: "刀具与清洁", icon: "knife", detail: "固定砧板，先让食材有平面再下刀。扶食材的手指向内弯，眼睛看刀刃。刀具单独清洗，切勿埋进水槽或试图接住落下的刀。备餐前和接触生肉、生蛋后，用肥皂和流动水洗手至少 20 秒。", sources: [safetyLinks.handling, safetyLinks.storage] },
  { id: "separate-food", title: "生熟分开", icon: "layers", detail: "生肉、生海鲜与熟食、即食食材分用砧板、刀具、夹具和餐盘。生肉密封放冰箱下层。不冲洗生禽肉，避免水花扩散污染。沾过生食的夹具先洗净再用，或直接换一把干净的。", sources: [safetyLinks.handling, safetyLinks.storage] },
  { id: "temperature", title: "用中心温度确认肉熟", icon: "thermometer", detail: "用干净的食品温度计测最厚处中心，避开骨头和锅底。探针碰过未熟食材后要清洗。课程中禽肉至少 74°C，猪牛绞肉至少 71°C，蛋类混合菜至少 71°C，鱼片至少 63°C，剩菜复热至少 74°C。整颗煎蛋让蛋白和蛋黄都凝固。肉色、汤色和计时仅供观察。", sources: [safetyLinks.temperature] },
  { id: "storage", title: "保存、解冻与复热", icon: "clock", detail: "冰箱冷藏维持在 4°C 或以下。易腐食物室温累计不超过 2 小时，环境超过 32°C 时不超过 1 小时。剩菜分装浅盒及时冷藏，冷藏剩菜一般 3–4 天内吃完，包装标示更短时以标示为准。生肉在冰箱解冻，超时或不确定保存条件的食物应丢弃。", sources: [safetyLinks.storage, safetyLinks.leftovers] },
] as const;

export const safeDoneness = {
  chicken: "用干净的食品温度计从侧面测最厚肉块的中心，至少 74°C 再出锅。",
  ground: "用干净的食品温度计测最厚处中心，各块至少 71°C。",
  egg: "蛋白和蛋黄都完全凝固。",
  eggDish: "蛋液全部凝固且中心至少达到 71°C。",
  fish: "用干净的食品温度计测鱼片最厚处中心，至少 63°C。",
};
