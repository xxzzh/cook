export type RescueCategory = "taste" | "heat" | "texture";

export type RescueCase = {
  id: string;
  category: RescueCategory;
  symptom: string;
  immediateFix: string;
  why: string;
  nextTime: string;
  relatedHref: string;
  relatedLabel: string;
};

export const rescueCategories: Record<RescueCategory, string> = {
  taste: "味道救场",
  heat: "火候与锅底",
  texture: "口感与形态",
};

export const rescueCases: readonly RescueCase[] = [
  {
    id: "too-salty",
    category: "taste",
    symptom: "菜炒咸了怎么办？",
    immediateFix: "立刻淋 2–3 汤匙（约 30–45 mL）饮用水或加一小把易熟无盐配菜（如生菜叶、番茄块、豆腐块）快翻稀释；若是汤菜直接兑开水再试味。",
    why: "水分蒸发后盐分浓缩，或放了生抽/豆瓣酱后又按原量加了盐。",
    nextTime: "把预量细盐分两份，临出锅前先放一半、尝过熟菜再补。",
    relatedHref: "/skills/salt",
    relatedLabel: "复练：盐分两次放",
  },
  {
    id: "too-sour-or-sweet",
    category: "taste",
    symptom: "糖醋 / 酸辣口放太酸或太甜？",
    immediateFix: "太酸了只补 1/4 茶匙（约 1 g）白糖；太甜了只沿着锅边补 1/2 茶匙（约 2.5 mL）米醋或几滴柠檬汁。每次只改一个方向，拌匀尝一口再决定。",
    why: "酸和甜同时狂补容易越调越重，最后整锅变成浓糖浆。",
    nextTime: "按「醋 2 : 糖 1」在小碗调好先尝一滴再下锅。",
    relatedHref: "/skills/balance",
    relatedLabel: "复练：找到酸甜平衡",
  },
  {
    id: "bland-finished",
    category: "taste",
    symptom: "已经出锅才发现菜太淡？",
    immediateFix: "别再回大火猛炒！绿叶菜和肉菜趁余温淋 1/2 茶匙（约 2.5 mL）生抽或拌极少细盐+几滴香油，热汤直接补一小撮盐搅匀即可。",
    why: "最后出锅前漏掉了干净勺取样试味这一步。",
    nextTime: "出锅关火前养成习惯：用干净小勺夹一小口吹凉尝味。",
    relatedHref: "/tools?tab=seasoning",
    relatedLabel: "打开调味比例换算台",
  },
  {
    id: "watery-greens",
    category: "heat",
    symptom: "炒青菜出了一大锅水、还发黄？",
    immediateFix: "立刻停火并把青菜用漏勺控出装盘（别继续泡在热汤里焖黄），若想补一点风味，盘面轻点几滴香油或极少生抽。",
    why: "洗完菜没沥干水，或一次塞太满、火偏小把「快炒」熬成了「水煮」。",
    nextTime: "提前 5 分钟甩干沥水、分批炒，并且先下梗再下叶。",
    relatedHref: "/skills/greens",
    relatedLabel: "复练：炒青菜先梗后叶",
  },
  {
    id: "iron-wok-sticking",
    category: "heat",
    symptom: "铁锅粘锅、食材扒在锅底铲不动？",
    immediateFix: "先调小火别硬铲（硬铲会碎成渣）！耐心多等 20–30 秒让蛋白质或淀粉表面结壳自然脱粘；若已焦干，沿锅边滴 1 汤匙（约 15 mL）热水借蒸汽把底铲松。",
    why: "铁锅没热透就下油，或食材表面带明水、一下锅就急着翻动。",
    nextTime: "用「热锅润油倒回法」：烧热铁锅晃满油壁再倒回多余油，食材擦干再下。",
    relatedHref: "/pantry",
    relatedLabel: "看铁锅油量与润锅图鉴",
  },
  {
    id: "scorched-bottom",
    category: "heat",
    symptom: "锅底轻微糊了、闻到焦糊味？",
    immediateFix: "第一时间关火！千万不要拿锅铲去刮锅底黑垢（会把苦味拌进整盘菜），直接把上层完好的食材轻盛到干净碗里，换锅或洗锅再收尾。",
    why: "含糖酱汁（照烧汁、糖醋汁）或蒜末、豆瓣酱用大火烧太久。",
    nextTime: "爆香蒜/豆瓣酱与淋含糖酱汁前，一定提前调到中小火或小火。",
    relatedHref: "/skills/aromatics",
    relatedLabel: "复练：先爆香再下主料",
  },
  {
    id: "dry-chicken",
    category: "texture",
    symptom: "鸡肉 / 猪肉片炒得发柴发干？",
    immediateFix: "关火后把肉拌入现成酱汁或菜汁里裹润，或搭配番茄、洋葱、蘑菇等带汁配菜同吃，避免继续回锅翻炒。",
    why: "肉片切得厚薄不均、叠堆炒太久，或超出安全中心温度（74°C / 71°C）后还继续大火炒。",
    nextTime: "切相近厚度、单层分批快炒，一测达安全中心温度就立刻先盛出。",
    relatedHref: "/skills/stir-fry",
    relatedLabel: "复练：小批量分开炒",
  },
  {
    id: "broken-tofu",
    category: "texture",
    symptom: "煎豆腐一翻就碎成渣？",
    immediateFix: "顺势改成「家常酱香碎豆腐」或加点葱花、生抽、少量水微沸收汁，拌米饭反而特别入味下饭！",
    why: "误用了含水量极高的内酯嫩豆腐来煎，或第一面还没煎出金黄薄壳就急着翻面。",
    nextTime: "煎豆腐选板豆腐（老豆腐），用厨房纸吸干表面水分，静煎 2 分钟轻推松动再翻。",
    relatedHref: "/skills/pan-fry",
    relatedLabel: "复练：底面定型再翻面",
  },
  {
    id: "lumpy-slurry",
    category: "texture",
    symptom: "勾芡结成白疙瘩，或汤汁太稀挂不住？",
    immediateFix: "结疙瘩立刻挑出白块；太稀就另取 1/2 茶匙（约 1.5 g）玉米淀粉加 2 汤匙（约 30 mL）冷水搅匀，转小火沿锅边慢慢淋入轻推至透亮。",
    why: "把干淀粉直接撒入热锅、用热水调淀粉，或淋入前没把沉底的淀粉重新搅匀。",
    nextTime: "水淀粉必须冷水 1:3 调开，下锅前瞬间再搅三圈，转小火绕圈淋入。",
    relatedHref: "/pantry#cornstarch",
    relatedLabel: "查图鉴：玉米淀粉正确勾芡",
  },
  {
    id: "honeycomb-steamed-egg",
    category: "texture",
    symptom: "蒸水蛋全是蜂窝孔或表面积水？",
    immediateFix: "其实依然完全熟透可安全食用——淋 1/2 茶匙（约 2.5 mL）生抽与几滴香油撒葱花，照样鲜香下饭。",
    why: "全程猛火蒸太久导致蛋液沸腾起泡，或没过筛、没扣耐热盘挡住锅盖滴落的冷凝水。",
    nextTime: "蛋水 1:1.5 过筛去泡，扣一只耐热小盘留微缝，上汽后中小火恒温蒸 8 分钟。",
    relatedHref: "/recipes/steamed-egg-custard",
    relatedLabel: "看：葱香蒸水蛋关键步骤",
  },
  {
    id: "cloudy-soup",
    category: "texture",
    symptom: "肉丸汤 / 炖牛肉汤浑浊、浮沫多？",
    immediateFix: "立刻把火从大火降为持续冒小泡的微沸状态，用密漏勺或汤勺把浮沫彻底撇净，再补几片姜去腥。",
    why: "全程大火剧烈翻滚把油脂和肉末冲散成浑汤，且沸后未撇浮沫。",
    nextTime: "水一煮开就撇沫并马上转小火微沸慢炖。",
    relatedHref: "/skills/simmer",
    relatedLabel: "复练：大滚转微沸",
  },
  {
    id: "rusty-iron-wok",
    category: "heat",
    symptom: "铁锅表面长了一层红锈还能用吗？",
    immediateFix: "轻度浮锈完全能救！用百洁布加温水与少量洗洁精/粗盐把锈斑刷净，冲净后立刻开小火把锅彻底烘干，趁温热用厨房纸薄抹一层食用油。",
    why: "洗完铁锅没有烘干水分就自然晾放过夜。",
    nextTime: "铁锅每次用完洗净后，务必开小火 20 秒烘至锅面全干再收起。",
    relatedHref: "/pantry#carbon-steel-wok",
    relatedLabel: "看图鉴：碳钢/铁锅保养要点",
  },
];
