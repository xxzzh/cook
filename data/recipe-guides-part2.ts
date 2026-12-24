import type { GuideStep } from "./recipe-guides-part1";

/**
 * 第二批（20 道）：进阶炒煎炖蒸（8 道）+ 复盘迭代菜（2 道）+ 西餐日常（10 道）
 * 严格保证：每一张配图均与本道菜真实食材与步骤 100% 匹配。
 */
export const recipeGuidesPart2: Record<string, readonly GuideStep[]> = {
  "stir-fried-zucchini": [
    {
      phase: "擦干切 4 mm 半圆片",
      text: "西葫芦洗净后用厨房纸彻底擦干表面，纵向对半剖开，切面贴稳砧板后切成约 4 mm 均匀半圆片；2 茶匙油与 1/4 茶匙细盐提前量好。",
      successSignal: "西葫芦片厚薄均匀、表面干爽不挂水。",
    },
    {
      phase: "短时预热锅具、铺开薄油",
      text: "碳钢锅中火短时预热约 20–30 秒，倒入 2 茶匙室温食用油轻轻晃匀；看到油面流动顺滑、略现细微油纹但完全不冒烟时即为下菜最佳油温。",
      successSignal: "薄油铺开顺滑无烟，绝不用滴水试温。",
      tip: "若用不粘锅，请改从冷锅直接加油、开中小火一起升温保护涂层。",
      isKeyStep: true,
      keyFocus: "热锅冷油看流动性 · 不冒烟即下菜",
      visual: {
        illustration: "action-thin-oil",
        caption: "油在锅底轻晃就能顺畅铺开且没有烟，就是下西葫芦片的理想温度。",
        size: "featured",
      },
    },
    {
      phase: "中火快炒至边缘半透明",
      text: "贴近锅面滑入西葫芦片，保持中火持续翻炒约 90 秒；看到最厚一片的边缘转为半透明、中心仍带微脆时撒入 1/4 茶匙细盐快翻均匀。",
      successSignal: "下锅有轻快滋滋声，瓜片透亮微脆不出大量汤水。",
      timerSeconds: 90,
    },
    {
      phase: "立刻关火装盘",
      text: "盐翻匀后第一时间关火盛出，避免余温把西葫芦焖软出水。",
      successSignal: "清甜爽脆、色泽翠白分明。",
      visual: {
        illustration: "stir-fried-zucchini",
        caption: "清炒西葫芦片成品：薄脆清爽、盘底几乎无积水。",
        size: "compact",
      },
    },
  ],

  "garlic-cabbage": [
    {
      phase: "手撕包菜沥干、备蒜片",
      text: "卷心菜剥叶洗净后彻底沥干水分，用手撕成约一口大小的不规则片（去掉特别粗硬的老主梗或斜片薄）；2 瓣大蒜切薄片单独放一小碟。",
      successSignal: "菜叶干爽不滴水，蒜片厚薄接近、方便同时出香。",
    },
    {
      phase: "中小火温油短炒蒜片",
      text: "炒锅加 2 茶匙油开中小火，下入蒜片用锅铲持续轻推；刚闻到清冽蒜香、蒜片边缘仍保持浅米白时立刻准备下包菜，切勿炒到焦黄发苦。",
      successSignal: "满锅蒜香且蒜片色浅不焦边。",
      isKeyStep: true,
      keyFocus: "中小火闻香即下 · 蒜片不发黑发苦",
      visual: {
        illustration: "action-warm-garlic",
        caption: "蒜片在薄油中保持浅色、刚释放香气就立刻滑入卷心菜降温。",
        size: "featured",
      },
    },
    {
      phase: "转中火快炒至爽脆加盐",
      text: "倒入沥干的卷心菜立刻调中火翻炒约 90 秒，让蒜香均匀裹上菜叶；待厚梗变软透亮后撒入 1/4 茶匙细盐快翻均匀，随即关火出锅。",
      successSignal: "菜叶油亮柔润、菜梗脆甜，蒜片金黄不焦。",
      timerSeconds: 90,
      visual: {
        illustration: "garlic-cabbage",
        caption: "蒜香手撕卷心菜成品：脆嫩甘甜、蒜香浓郁。",
        size: "compact",
      },
    },
  ],

  "mushroom-broccoli": [
    {
      phase: "分切食材与盐分两份",
      text: "西兰花洗净掰成约 3 cm 均匀小朵；白蘑菇洗净擦干切成约 4 mm 厚片。将 1/4 茶匙细盐预先平分到两个小碟里，准备分次试味调味。",
      successSignal: "西兰花大小接近，盐分两小碟摆齐，绝不一把倒完。",
      visual: {
        illustration: "action-measure",
        caption: "把细盐预先量好并分成两小份，方便第一次调味后尝味微调。",
        size: "compact",
      },
    },
    {
      phase: "西兰花沸水快焯 2 分钟沥干",
      text: "汤锅烧开 1 L 水，下西兰花复沸后焯煮 2 分钟至花球翠绿、粗梗可用筷子扎入，立刻用漏勺捞出彻底沥干水分。",
      successSignal: "花球鲜绿脆嫩、不挂多余沸水。",
      timerSeconds: 120,
      isKeyStep: true,
      keyFocus: "先焯后炒 · 保持西兰花翠绿与同步熟度",
      visual: {
        illustration: "action-lift-vegetables",
        caption: "用长柄漏勺捞起焯好的西兰花，抖净水分再入炒锅。",
        size: "featured",
      },
    },
    {
      phase: "先炒透白蘑菇、再合炒加第一份盐",
      text: "炒锅加 2 茶匙油中火加热，先下蘑菇片翻炒至体积缩小、边缘微微焦香熟透；倒入沥干的西兰花与第一份盐快速翻匀约 30 秒。",
      successSignal: "蘑菇鲜香软透、西兰花表面油亮。",
    },
    {
      phase: "干净勺试味后微调出锅",
      text: "用一把干净小勺夹一小块熟菜稍放凉尝味：咸度合适就直接关火，若偏淡只补第二份盐中的一小部分，翻匀立即盛盘。",
      successSignal: "蘑菇清鲜与西兰花脆甜突出，咸度刚刚好。",
      visual: {
        illustration: "mushroom-broccoli",
        caption: "蘑菇炒西兰花成品。",
        size: "compact",
      },
    },
  ],

  "sweet-sour-tofu": [
    {
      phase: "豆腐吸干切片、先调糖醋碗汁",
      text: "板豆腐切约 1 cm 厚方片，用厨房纸轻按吸干两面水分。小碗中拌匀 2 茶匙米醋、1 茶匙糖、1 茶匙生抽与 2 汤匙饮用水，先尝一滴熟悉基础酸甜味。",
      successSignal: "豆腐干爽不滴水，碗汁糖粒化开、酸甜分明。",
      visual: {
        illustration: "action-mix-sauce",
        caption: "醋 2 : 糖 1 起步调匀碗汁，开火前先尝一口心中有数。",
        size: "compact",
      },
    },
    {
      phase: "中小火两面煎出浅金薄壳",
      text: "平底不粘锅冷锅加 2 茶匙油，中小火单层排入豆腐片；每面静煎约 2 分钟，轻推能轻松滑动且呈浅金色再翻面，把两面都煎香定型。",
      successSignal: "两面薄壳浅金完整，没有粘底碎裂。",
      tip: "耐心等到 2 分钟后轻推测试，还粘锅就再多等 20 秒。",
      timerSeconds: 120,
      isKeyStep: true,
      keyFocus: "单层慢煎 2 分钟 · 浅金薄壳才挂汁",
      visual: {
        illustration: "action-tofu-crust",
        caption: "两面煎出微脆浅金外壳，后续淋糖醋汁更易吸附入味。",
        size: "featured",
      },
    },
    {
      phase: "转小火淋汁、试味微调酸或甜",
      text: "转小火确认锅底无积油，沿锅边淋入糖醋汁，轻晃翻面让汁微沸冒泡包裹豆腐；舀一滴汤汁放凉尝味，偏酸补极少糖、偏甜补极少醋（一次只调一项），尚留少量流动浓汁时关火盛盘。",
      successSignal: "豆腐外韧里嫩、酸甜开胃，酱汁亮泽挂面不干焦。",
      visual: {
        illustration: "sweet-sour-tofu",
        caption: "酸甜煎豆腐成品。",
        size: "compact",
      },
    },
  ],

  "pepper-chicken": [
    {
      phase: "先备蔬菜，生熟分区切鸡肉条",
      text: "先用干净砧板洗切红甜椒条、摘去甜豆两端老筋并沥干；再换生食刀板把去骨鸡腿肉切成约 1 cm 粗细均匀的条，用厨房纸轻按吸去表面水分，生食夹与熟食碗分置两侧。",
      successSignal: "肉条厚度一致，生肉区与蔬菜、熟碗完全隔离。",
      visual: {
        illustration: "action-prep-zones",
        caption: "生鸡肉与熟食用具、盛盘提前分好区域，避免交叉污染。",
        size: "compact",
      },
    },
    {
      phase: "单层分批炒鸡肉并测温 ≥74°C",
      text: "炒锅中火热半份油，用生食夹将鸡肉条分批铺成单层（肉条间留空隙不叠堆），翻炒至表面微金；每批用温度计测最厚几条中心至少达 74°C 再盛入干净熟食碗。",
      successSignal: "肉条煎炒上色不煮水，每批最厚中心均达到 74°C。",
      isKeyStep: true,
      keyFocus: "单层不叠堆 · 中心温度 ≥74°C",
      visual: {
        illustration: "action-chicken-layer",
        caption: "鸡肉铺成单层留空隙，锅温不骤降才能炒出香气不大量出水。",
        size: "featured",
      },
    },
    {
      phase: "中火快炒彩椒甜豆",
      text: "锅内补余下少量油，中火滑入红甜椒条与甜豆快速翻炒约 60–90 秒，至甜豆转深翠绿、甜椒边缘微软但仍保有清脆口感。",
      successSignal: "蔬菜鲜亮透热、无生豆青味。",
    },
    {
      phase: "回锅鸡肉淋生抽翻匀出锅",
      text: "倒回已熟鸡肉条，沿锅边淋入 2 茶匙生抽中火快翻 20 秒让鸡肉重新透热、香气融合，关火装盘。",
      successSignal: "色彩明快、咸鲜多汁，鸡肉嫩弹、彩椒甜豆爽脆。",
      visual: {
        illustration: "pepper-chicken",
        caption: "彩椒甜豆炒鸡肉成品。",
        size: "compact",
      },
    },
  ],

  "pan-fried-tofu": [
    {
      phase: "切 1 cm 厚片并用厨房纸吸干",
      text: "板豆腐切成约 1 cm 厚的均匀方片，平铺在厨房纸上，上面再覆一张厨房纸轻按吸去表面明水。",
      successSignal: "豆腐两面干爽，不渗水珠。",
      visual: {
        illustration: "action-dry-tofu",
        caption: "吸干水分既能防止下锅爆油，又能更快煎出干爽金黄壳。",
        size: "compact",
      },
    },
    {
      phase: "冷锅中小火排成单层静煎",
      text: "平底不粘锅冷锅加 2 茶匙油，开中小火热油后将豆腐逐片单层排开，片与片之间留出空隙；前 2 分钟不要急着翻动，让底面充分形成薄壳。",
      successSignal: "锅内发出温和滋滋声，2 分钟后用锅铲轻推整片可轻松滑动。",
      tip: "如果轻轻一推还觉得发粘，就再多煎 20–30 秒，绝不硬铲。",
      timerSeconds: 120,
      isKeyStep: true,
      keyFocus: "静煎 2 分钟不急翻 · 轻推松动即成型",
      visual: {
        illustration: "action-tofu-crust",
        caption: "第一面呈浅金薄壳且可整片抬起，逐片翻面零碎裂。",
        size: "featured",
      },
    },
    {
      phase: "煎金另一面、轻撒细盐装盘",
      text: "逐片翻面后继续用中小火把第二面煎至同样浅金，均匀撒上 1/4 茶匙细盐（或出锅蘸椒盐/生抽），关火轻铲入盘。",
      successSignal: "两面金黄微脆、切开中心柔嫩滚烫。",
      visual: {
        illustration: "pan-fried-tofu",
        caption: "两面金黄煎豆腐成品。",
        size: "compact",
      },
    },
  ],

  "radish-meatball-soup": [
    {
      phase: "切白萝卜块、拌馅搓匀小肉丸",
      text: "先用干净蔬菜砧板把白萝卜切约 1 cm 均匀小块、姜切片。把 1/4 茶匙盐分两份，先用一半拌入 170 g 猪绞肉搅匀上劲，搓成直径约 2–3 cm 大小接近的小丸（生肉用具独立放一侧）。",
      successSignal: "萝卜块与肉丸各自大小均匀，生熟区清晰分开。",
    },
    {
      phase: "先煮萝卜姜汤、转小火轻下肉丸",
      text: "2 L 汤锅加 700 mL 水、姜片与白萝卜大火烧沸，随即调小火贴近汤面轻轻放入肉丸防散开；放完后立即彻底洗手 20 秒。",
      successSignal: "水位远离锅沿不溢出，肉丸圆润不散碎。",
    },
    {
      phase: "微沸慢煮 8 分钟并测肉丸中心温度",
      text: "复沸后保持水面持续冒小泡的微沸状态慢煮 8 分钟；到点后先用筷子检查萝卜已软透，再捞最大两颗肉丸用温度计测中心至少达到 71°C。",
      successSignal: "萝卜清甜透软，最大肉丸中心 ≥71°C 且汤色清亮不浑。",
      timerSeconds: 480,
      isKeyStep: true,
      keyFocus: "全程小泡微沸 · 测最大肉丸 ≥71°C",
      visual: {
        illustration: "action-simmer-meatballs",
        caption: "小火微沸能保持汤色清亮，避免剧烈翻滚把肉丸冲散。",
        size: "featured",
      },
    },
    {
      phase: "干净勺试味、补盐关火盛汤",
      text: "用干净勺取一口汤放凉试味，按需加入余下的盐搅匀，关火后用长柄汤勺稳盛入碗。",
      successSignal: "汤清味鲜、肉丸嫩弹、萝卜甘甜。",
      visual: {
        illustration: "radish-meatball-soup",
        caption: "白萝卜肉丸汤成品。",
        size: "compact",
      },
    },
  ],

  "steamed-fish": [
    {
      phase: "鱼片摆盘铺姜、蒸锅加足水",
      text: "用生食夹把无刺鲷鱼片平铺入耐热盘，表面均匀铺上姜丝（小葱切细留到出锅再撒）。蒸锅加约 800 mL 足量水，确认水面低于蒸架且鱼盘四周留有蒸汽循环空隙。",
      successSignal: "蒸锅水位不碰盘底，干燥隔热手套与提盘夹就位。",
      visual: {
        illustration: "action-steamer-tools",
        caption: "放盘前先备好干燥隔热手套与提盘夹，远离烫伤风险。",
        size: "compact",
      },
    },
    {
      phase: "上大汽后放鱼、稳汽蒸 6 分钟",
      text: "大火把水彻底烧沸冒出明显白汽后，戴干燥隔热手套用提盘夹稳放鱼盘，盖紧锅盖；待蒸汽从盖边重新稳定冒出时开始计时 6 分钟。",
      successSignal: "计时起点准确（绝不从冷水计时），蒸汽稳定充沛。",
      timerSeconds: 360,
      isKeyStep: true,
      keyFocus: "水沸上汽后计时 6 分钟 · 测温 ≥63°C",
      visual: {
        illustration: "steamed-fish",
        caption: "姜丝清蒸鱼片成品：鱼肉洁白成瓣、鲜嫩不老。",
        size: "featured",
      },
    },
    {
      phase: "避蒸汽揭盖、测温达标淋汁",
      text: "到点后用锅盖挡住热汽、朝远离脸部一侧掀开；用干净温度计测鱼片最厚处中心达到 63°C（不足则盖回再蒸 1–2 分钟），达标即关火夹出，撒葱花并沿盘边淋 2 茶匙生抽。",
      successSignal: "鱼肉雪白、用筷子轻拨即成瓣，鲜嫩无腥味。",
    },
  ],

  "mushroom-greens": [
    {
      phase: "分梗叶沥干、香菇去蒂切片",
      text: "小白菜逐片洗净并在沥水篮里彻底沥干水分，将菜梗与菜叶分盘放好；鲜香菇洗净擦干表面，剪去硬蒂后切成约 4 mm 薄片。",
      successSignal: "菜叶干爽不滴水，梗叶分离、香菇厚薄均匀。",
    },
    {
      phase: "先炒香菇出鲜，再下菜梗",
      text: "炒锅加 2 茶匙油中火加热，先放香菇片翻炒约 60 秒至微微缩小、散出浓郁菇香；再滑入小白菜梗继续翻炒约 35 秒至菜梗油亮半透明。",
      successSignal: "香菇软透出香，菜梗边缘透亮。",
      isKeyStep: true,
      keyFocus: "香菇 → 菜梗 → 菜叶 · 三段入锅不出水",
      visual: {
        illustration: "action-add-stems",
        caption: "先下菜梗翻炒，给较厚菜梗留出充分受热时间。",
        size: "featured",
      },
    },
    {
      phase: "下菜叶加盐快翻、观察锅底出水量",
      text: "倒入嫩菜叶与 1/4 茶匙细盐，中火快速翻匀约 30 秒至叶片翠绿柔软立即关火盛盘；趁印象清晰观察锅底是否有积水，饭后顺手记一条 1 分钟复盘。",
      successSignal: "梗脆叶软、鲜香清甜，锅底干净少水。",
      visual: {
        illustration: "mushroom-greens",
        caption: "香菇炒青菜成品。",
        size: "compact",
      },
    },
  ],

  "soy-glazed-tofu": [
    {
      phase: "擦干豆腐片、调酱汁备葱花",
      text: "板豆腐切 1 cm 均匀厚片，用厨房纸按干两面水分；小碗拌匀 2 茶匙生抽与 1 汤匙饮用水，小葱切细花放在手边。",
      successSignal: "每片厚度相近、表面干爽，酱汁随时可下。",
      visual: {
        illustration: "action-dry-tofu",
        caption: "表面吸干水分是豆腐煎出完整金壳的第一步。",
        size: "compact",
      },
    },
    {
      phase: "中小火静煎至能轻推再翻面",
      text: "平底不粘锅冷锅加 2 茶匙油，中小火单层排入豆腐；耐心煎约 2 分钟，用硅胶铲轻推确认整片松动且呈浅金薄壳再翻面，把两面都煎到均匀浅金。",
      successSignal: "翻面零碎裂，记下这次下锅到能轻推的秒数便于下次迭代。",
      timerSeconds: 120,
      isKeyStep: true,
      keyFocus: "记录翻面时机 · 两面金黄零碎裂",
      visual: {
        illustration: "action-tofu-crust",
        caption: "不粘锅底、整片轻松铲起就是最稳的翻面信号。",
        size: "featured",
      },
    },
    {
      phase: "小火淋酱汁裹亮、撒葱关火",
      text: "转小火确保锅底只留薄油膜，沿锅边倒入生抽水，轻翻两面让豆腐均匀挂上酱香亮汁；待汁略微收浓（仍可流动）关火撒葱花盛盘。",
      successSignal: "咸鲜酱亮、外韧里嫩，完整片数清晰可数。",
      visual: {
        illustration: "soy-glazed-tofu",
        caption: "酱香煎豆腐成品。",
        size: "compact",
      },
    },
  ],

  "cheese-omelette": [
    {
      phase: "打匀蛋液、奶酪切细备熟盘",
      text: "2 个鸡蛋打入碗中加 1 小撮细盐充分打匀；20 g 切达奶酪切细丝或碎末；提前备好干净出餐盘（与打蛋碗分开）。",
      successSignal: "蛋液均匀顺滑，奶酪和出餐盘均已就位。",
    },
    {
      phase: "冷锅中小火薄油推蛋定型",
      text: "平底不粘锅冷锅加 1 茶匙油（或黄油），中小火烧至油易流动；倒入蛋液，用硅胶铲不断将锅边刚凝固的蛋皮轻轻往中间推，并倾斜锅身让未凝蛋液流向空处，约 60 秒至底部成片、表面仅微湿。",
      successSignal: "底部完整定型可铲起，上层不再有大量流动生蛋液。",
      timerSeconds: 60,
    },
    {
      phase: "半面撒奶酪、轻柔对折闷熟",
      text: "将切细的切达奶酪均匀撒在一半蛋面上，用硅胶铲托起空白的半边轻轻折合盖住奶酪；调最小火续煎约 30–45 秒，确认蛋卷中心达 71°C 且无生蛋液、奶酪完全融化。",
      successSignal: "折合完整不断裂，切开内部松软、奶酪拉丝融化。",
      isKeyStep: true,
      keyFocus: "底部定型即撒奶酪对折 · 小火闷融不焦底",
      visual: {
        illustration: "action-omelette-fold",
        caption: "用硅胶铲顺着已定型的边缘托起半边蛋皮，轻柔对折。",
        size: "featured",
      },
    },
    {
      phase: "滑入干净餐盘趁热享用",
      text: "关火后直接倾斜锅身，用硅胶铲辅助将蛋卷完整滑入干净餐盘。",
      successSignal: "金黄嫩滑、奶香浓郁。",
      visual: {
        illustration: "cheese-omelette",
        caption: "芝士煎蛋卷成品。",
        size: "compact",
      },
    },
  ],

  "butter-spinach": [
    {
      phase: "菠菜摘洗沥干、梗叶分切",
      text: "菠菜摘去红根，在流动水下洗净叶片间泥沙并充分沥干；把较粗的菠菜梗切短，与嫩菠菜叶分开放置。",
      successSignal: "梗叶分离，叶片之间无明显积水。",
    },
    {
      phase: "冷锅中小火慢融黄油先炒梗",
      text: "平底锅冷锅放入 8 g 无盐黄油，开中小火温和融化（避免高温把黄油烧黑焦苦）；黄油刚完全融化冒泡即先下菠菜梗翻炒约 30 秒至边缘微软。",
      successSignal: "黄油呈清亮淡金色散发奶香，无焦黑颗粒。",
      isKeyStep: true,
      keyFocus: "冷锅中小火融黄油 · 先梗后叶防焦苦",
      visual: {
        illustration: "butter-spinach",
        caption: "黄油炒菠菜成品：叶片翠绿润泽、黄油奶香清甜不腻。",
        size: "featured",
      },
    },
    {
      phase: "下菠菜叶快翻 45 秒调味出锅",
      text: "放入全部菠菜叶中火翻拌约 45 秒，看到叶片均匀变软收拢后，撒 1 小撮细盐与现磨黑胡椒粉拌匀，立刻关火盛盘。",
      successSignal: "叶片油亮翠绿、菜梗脆嫩，锅底不积水。",
      timerSeconds: 45,
    },
  ],

  "lemon-pan-chicken": [
    {
      phase: "擦干鸡胸片、两面调味并分区",
      text: "先量好 2 茶匙柠檬汁，摆好干净熟食盘与熟食夹。去骨鸡胸肉（约 1.5 cm 均匀厚度）不冲洗，用厨房纸彻底按干表面水分后两面轻撒 1/4 茶匙细盐和黑胡椒粉。",
      successSignal: "两片鸡排厚度接近、表面干爽，生熟用具隔离。",
      visual: {
        illustration: "action-prep-zones",
        caption: "提前分好生鸡肉区与熟食盛盘，避免出锅交叉污染。",
        size: "compact",
      },
    },
    {
      phase: "中火单层煎第一面至浅金松动",
      text: "平底锅冷锅加 2 茶匙油，中火加热至油易流动；用生食夹单层铺开鸡排，保持中火静煎约 3 分钟，直到边缘泛白、底面呈诱人浅金色且轻推能轻松抬起再翻面。",
      successSignal: "第一面上色均匀，翻面不粘锅不撕肉。",
      timerSeconds: 180,
      isKeyStep: true,
      keyFocus: "静煎 3 分钟定型上色 · 翻面转中小火测 ≥74°C",
      visual: {
        illustration: "action-chicken-layer",
        caption: "鸡排单层平铺留空隙，受热均匀才能煎出漂亮浅金焦香。",
        size: "featured",
      },
    },
    {
      phase: "翻面转中小火煎透并测温 ≥74°C",
      text: "翻面后立刻转中小火续煎 2–3 分钟；用干净食品温度计从侧面插入两片鸡排最厚处中心，确认均达到 74°C 后关火。",
      successSignal: "两片中心温度均达标，切开鲜嫩多汁不发柴。",
      visual: {
        illustration: "action-thermometer",
        caption: "两片鸡排都要从侧面测最厚处中心，达到 74°C 再关火。",
        size: "compact",
      },
    },
    {
      phase: "熟食夹装盘后淋鲜柠檬汁",
      text: "换干净熟食夹将鸡排盛入熟食盘，静置 1 分钟锁住肉汁，吃前均匀淋上 2 茶匙鲜榨柠檬汁提鲜解腻。",
      successSignal: "焦香嫩滑、柠檬清香扑鼻（切勿直接把柠檬汁倒进热油锅）。",
    },
  ],

  "tomato-pasta": [
    {
      phase: "选深汤锅备水、切蒜片开罐",
      text: "选用约 3 L 深汤锅倒入 1.5 L 饮用水（确认水位远低于锅沿留足防溢空间）；1 瓣大蒜切薄片，打开 240 g 无盐罐装番茄碎备在手边。",
      successSignal: "汤锅空间宽裕，长柄夹与蒜片、番茄碎全部备齐。",
    },
    {
      phase: "沸水煮面并留半碗面汤",
      text: "水彻底沸腾后散开放入 160 g 干意大利面，按包装建议时间煮至咬开无粉白硬芯；先关火，用长柄夹把面夹到干净碗中，并特意舀出半小碗煮面水备用（切勿端整锅沸水去倒）。",
      successSignal: "面条弹牙无白芯，留好的面水能帮助后续乳化裹汁。",
      tip: "离开水锅前先关火，用长柄夹夹面比端整锅倒水安全得多。",
      visual: {
        illustration: "action-pasta-pot",
        caption: "在留有充足空间的深锅中煮面，水面不会翻涌溢出。",
        size: "compact",
      },
    },
    {
      phase: "温油炒蒜、小火熬浓番茄酱",
      text: "小炒锅加 2 茶匙橄榄油中小火加热，蒜片刚出香立刻倒入番茄碎和 1/4 茶匙细盐；转小火维持稳定小泡慢熬约 6 分钟，中途用锅铲轻压至酱汁微浓油润。",
      successSignal: "番茄软烂融合、酱汁冒细泡变浓稠且不干底。",
      timerSeconds: 360,
      isKeyStep: true,
      keyFocus: "小火慢熬 6 分钟 · 番茄变浓再拌面",
      visual: {
        illustration: "action-tomato-sauce",
        caption: "小火稳定冒泡慢煮，番茄果肉可用锅铲轻松压开成浓酱。",
        size: "featured",
      },
    },
    {
      phase: "回锅拌面、逐匙加面水乳化",
      text: "将意面倒入番茄酱中充分翻拌；若觉得偏稠，逐匙淋入备好的煮面水轻拌至酱汁丝滑均匀挂满每根面条，热透即关火盛盘。",
      successSignal: "酸甜浓郁、每根面条都被薄亮番茄汁包裹。",
      visual: {
        illustration: "tomato-pasta",
        caption: "番茄意面成品。",
        size: "compact",
      },
    },
  ],

  "mushroom-milk-soup": [
    {
      phase: "白蘑菇擦干切片、备好黄油与面粉",
      text: "180 g 白蘑菇洗净擦干切成均匀薄片；提前量好 8 g 黄油、1 汤匙面粉、250 mL 牛奶与 200 mL 饮用水，以及 1 个干净浅保鲜盒备用。",
      successSignal: "蘑菇片厚薄一致，所有液体与粉类均已量齐。",
    },
    {
      phase: "中小火用黄油把蘑菇炒香缩小",
      text: "小汤锅中小火融化黄油，倒入蘑菇片持续翻炒约 3 分钟，直到蘑菇明显缩小、水分收干并散发浓郁菌菇香气。",
      successSignal: "蘑菇片变软带微金边，锅底无多余积水。",
    },
    {
      phase: "炒匀面粉、分次加水煮至微稠无疙瘩",
      text: "往蘑菇里均匀撒入 1 汤匙面粉拌匀包裹，先淋入少量水用搅拌勺充分调开防结块，再分次倒入余下饮用水，小火轻沸 3 分钟至汤底顺滑微稠。",
      successSignal: "汤底细腻顺滑、完全不见干面粉疙瘩。",
      timerSeconds: 180,
      isKeyStep: true,
      keyFocus: "先少量水调开面粉 · 杜绝结块的关键",
      visual: {
        illustration: "mushroom-milk-soup",
        caption: "奶香蘑菇汤成品状态：乳白丝滑浓稠，无粉团不焦底。",
        size: "featured",
      },
    },
    {
      phase: "倒牛奶小火轻搅至冒小泡并调味",
      text: "转小火倒入 250 mL 巴氏杀菌牛奶，持续轻轻搅拌至锅边稳定冒细小泡（切勿大火猛滚防溢锅焦底）；加 1/4 茶匙细盐与黑胡椒粉拌匀关火盛出，若有剩汤立即分装浅盒冷藏。",
      successSignal: "奶香醇厚、蘑菇软滑透热，锅底干净无焦结。",
    },
  ],

  "garden-salad": [
    {
      phase: "即食蔬果洗净彻底沥干",
      text: "罗马生菜、黄瓜和小番茄在流动水下洗净，放入沥水篮充分沥干（或用厨房纸轻吸水分），确保叶片干爽不稀释油醋汁。",
      successSignal: "蔬菜洁净干爽、无明显积水。",
      visual: {
        illustration: "action-washed-salad",
        caption: "生食蔬果务必用流动水洗净并充分沥干，沙拉才会爽脆挂汁。",
        size: "compact",
      },
    },
    {
      phase: "用干净即食刀板切配、盐分两份",
      text: "使用专用干净即食砧板与刀：黄瓜切薄片、小番茄对半切、罗马生菜手撕成适口大小放入大拌碗；1/8 茶匙细盐预量并分成两小份。",
      successSignal: "全程远离生肉用具，食材大小适口。",
    },
    {
      phase: "现调柠檬油醋汁、分次轻拌试味",
      text: "小碗中把 2 茶匙橄榄油、1 茶匙鲜榨柠檬汁、1/2 茶匙米醋（或白葡萄酒醋）与第一份盐充分搅打乳化；先淋大半油醋汁轻拌，用干净叉子试尝一口，偏淡再按需补余下盐与汁，临上桌即拌即吃。",
      successSignal: "叶片挂着薄薄光泽、爽脆清新，碗底不积汁。",
      isKeyStep: true,
      keyFocus: "油醋搅匀乳化 · 上桌前轻拌保脆爽",
      visual: {
        illustration: "garden-salad",
        caption: "柠檬油醋田园沙拉成品：清爽明亮、轻盈不积汁。",
        size: "featured",
      },
    },
  ],

  "herbed-skillet-potatoes": [
    {
      phase: "切 5 mm 匀片、先煮软再彻底吸干",
      text: "土豆洗净去皮，切出平面贴稳砧板后切成约 5 mm 厚均匀圆片；汤锅烧沸 750 mL 水，下土豆片煮约 4 分钟至筷子可轻松扎入，立即捞出铺开用厨房纸吸干表面水分。",
      successSignal: "土豆片中心已软透但保持整片，表面完全干爽。",
      timerSeconds: 240,
    },
    {
      phase: "单层中火慢煎至金边松动再翻面",
      text: "平底锅冷锅加 2 茶匙油中火加热，将吸干的土豆片单层平铺（互不重叠）；耐心静煎至底面泛起焦香浅金边、用铲轻推能轻松滑动时再逐片翻面。",
      successSignal: "土豆片整片抬起不碎，底面金黄微脆。",
      isKeyStep: true,
      keyFocus: "先煮后煎单层铺 · 金边松动再翻面",
      visual: {
        illustration: "action-potato-layer",
        caption: "土豆片铺成单层留空隙，煎出边缘浅金再翻面最完整。",
        size: "featured",
      },
    },
    {
      phase: "煎金另一面、撒迷迭香与盐出锅",
      text: "第二面同样煎至浅金香脆后，均匀撒入 1/4 茶匙干迷迭香与 1/4 茶匙细盐翻晃激出草本香气，关火盛盘。",
      successSignal: "外层酥香、内心绵软、草本香气浓郁。",
      visual: {
        illustration: "herbed-skillet-potatoes",
        caption: "迷迭香煎土豆片成品。",
        size: "compact",
      },
    },
  ],

  "tomato-cheese-toast": [
    {
      phase: "备好锅盖，番茄切薄片吸干水",
      text: "平底不粘锅稳放炉灶、锅柄朝内，把匹配的锅盖放在顺手位置。番茄洗净切约 3–4 mm 薄片并用厨房纸轻按吸去多余汁水，马苏里拉奶酪切细丝备用。",
      successSignal: "番茄片薄且干爽，不会把吐司浸湿变软。",
    },
    {
      phase: "小火黄油先把吐司一面烘香",
      text: "冷锅放 5 g 无盐黄油小火融化，放吐司先把第一面烘至浅金微脆；翻面后在刚烘脆的这一面薄铺一层番茄片，再均匀撒上奶酪丝与黑胡椒粉。",
      successSignal: "吐司底面微脆，配料薄铺均匀。",
    },
    {
      phase: "盖盖小火焖 2 分钟至奶酪融化",
      text: "盖上锅盖保持小火静焖约 2 分钟（全程在旁看管防焦底）；看到奶酪完全融化拉丝、吐司底面呈金黄色时先关火，将锅盖朝远离脸的方向揭开，用铲盛盘。",
      successSignal: "奶酪均匀融化、番茄温热、吐司边缘酥脆不焦黑。",
      timerSeconds: 120,
      isKeyStep: true,
      keyFocus: "全程小火加盖 2 分钟 · 奶酪融化底面酥脆",
      visual: {
        illustration: "tomato-cheese-toast",
        caption: "番茄奶酪吐司成品：奶酪融化拉丝、底面香脆。",
        size: "featured",
      },
    },
  ],

  "pan-seared-cod": [
    {
      phase: "冷藏解冻、彻底吸干并生熟分区",
      text: "无刺鳕鱼片提前在冰箱冷藏室解冻，取出后用干厨房纸两面仔细轻按吸干所有水分，临下锅前轻撒 1/4 茶匙细盐与黑胡椒粉；干净熟食盛盘与熟铲另放一侧，柠檬汁备好。",
      successSignal: "鱼片表面干爽无水珠，生熟用具严格分开。",
    },
    {
      phase: "短时预热薄油、贴面轻放煎定型",
      text: "平底锅中火短时预热后倒入 2 茶匙食用油（若用不粘锅则冷锅加油中小火升温）；油易流动无烟时将鱼片贴近锅面轻放，静煎约 2 分钟，待底面煎出浅金薄壳且锅铲能顺畅探入再轻柔翻面。",
      successSignal: "下锅有轻柔滋滋声，翻面时鱼片完整不碎裂。",
      tip: "鳕鱼肉质细嫩，前 2 分钟切忌反复拨动，等底面定型再翻一次即可。",
      timerSeconds: 120,
      visual: {
        illustration: "action-thin-oil",
        caption: "锅底薄油流动不冒烟时下鱼，鱼皮/表面不易粘锅。",
        size: "compact",
      },
    },
    {
      phase: "转中小火测中心 ≥63°C、出锅淋柠檬",
      text: "翻面后转中小火续煎 2–3 分钟，用干净食品温度计从侧面探入每片最厚处中心，确认达到 63°C 且鱼肉雪白成瓣后关火；换干净铲装盘，最后淋上 2 茶匙鲜榨柠檬汁。",
      successSignal: "外层浅金香酥、内里蒜瓣般嫩滑，最厚中心 ≥63°C。",
      isKeyStep: true,
      keyFocus: "侧面测最厚处 ≥63°C · 鲜嫩不煎老",
      visual: {
        illustration: "action-cod-temperature",
        caption: "食品温度计从鱼片侧面探入最厚中心，达到 63°C 即刻出锅最嫩。",
        size: "featured",
      },
    },
  ],

  "apple-oatmeal": [
    {
      phase: "苹果去芯切小丁、备齐燕麦与牛奶",
      text: "苹果洗净去芯切成约 1 cm 均匀小丁，量好 70 g 即煮燕麦片、370 mL 饮用水与 100 mL 牛奶；若同时做吐司等早餐，按顺序先把这锅燕麦粥煮好。",
      successSignal: "所有食材量齐，苹果丁大小接近、易同时煮软。",
    },
    {
      phase: "先煮苹果再下燕麦小火熬软",
      text: "小汤锅加水与苹果丁大火烧沸后转小火，倒入即煮燕麦片并轻轻搅拌约 3 分钟，直到燕麦充分吸水变得软糯顺滑、苹果丁能用勺背压软。",
      successSignal: "燕麦稠度适中不粘底，苹果丁散发清甜果香。",
      timerSeconds: 180,
      isKeyStep: true,
      keyFocus: "小火轻搅 3 分钟 · 软糯顺滑不粘底",
      visual: {
        illustration: "action-oat-consistency",
        caption: "煮到苹果丁柔软、燕麦呈温润易舀起的绵滑稠度。",
        size: "featured",
      },
    },
    {
      phase: "加牛奶温热、撒肉桂关火盖盖",
      text: "倒入 100 mL 牛奶轻搅至再次温热冒小泡，撒一小撮肉桂粉拌匀后立即关火盖盖（不在无人看管时开火保温），上桌前盛碗享用。",
      successSignal: "奶香与苹果肉桂香气融合，温热绵滑。",
      visual: {
        illustration: "apple-oatmeal",
        caption: "苹果肉桂燕麦粥成品。",
        size: "compact",
      },
    },
  ],
};
