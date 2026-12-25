import type { GuideStep } from "./recipe-guides-part1";

/**
 * v2.1 扩充的 24 道菜谱完整分步指南（均配有真实本菜成品图及无穿帮通用动作图）。
 */
export const recipeGuidesExpanded: Record<string, readonly GuideStep[]> = {
  "cola-chicken-wings": [
    {
      phase: "吸干划刀，备齐调料",
      text: "8 个鸡翅中不冲洗，用厨房纸把两面水彻底按干，在背面各划两道浅口（不切断骨头）方便入味；切 4 片姜，量好 2 茶匙生抽、1/2 茶匙老抽与 220 mL 可乐放在手边。",
      successSignal: "鸡翅表面干爽，所有调料提前排好。",
      visual: { illustration: "action-prep-zones", caption: "生鸡翅与熟食盘分区摆放，避免生熟交叉。", size: "compact" },
    },
    {
      phase: "薄油两面煎至焦黄出油",
      text: "平底锅抹 1 茶匙薄油，中火排入鸡翅不要挤叠，每面耐心煎约 2.5 分钟至鸡皮呈现焦黄色并逼出油脂，投入姜片炒出香气。",
      successSignal: "鸡皮金黄微脆、锅底有香气无血水。",
      timerSeconds: 300,
    },
    {
      phase: "加可乐焖煮并守锅收亮汁",
      text: "淋入 2 茶匙生抽、1/2 茶匙老抽与 220 mL 可乐，大火烧开撇去少量浮沫后转中小火加盖焖 12 分钟；最后揭盖转中火不停轻翻约 2 分钟，待汤汁浓亮挂满鸡翅、测最厚处中心 ≥74°C 关火。",
      successSignal: "鸡翅表面裹上琥珀亮釉，肉质软嫩多汁且中心 ≥74°C。",
      tip: "最后收汁含糖量高，切忌离开灶台，看到大泡变细密亮泡就立刻关火。",
      timerSeconds: 720,
      isKeyStep: true,
      keyFocus: "先煎皮逼油 · 最后 2 分钟守锅收亮汁",
      visual: { illustration: "cola-chicken-wings", caption: "可乐鸡翅成品：色泽琥珀透亮、撒葱花芝麻增香。", size: "featured" },
    },
    {
      phase: "装盘撒葱花白芝麻",
      text: "夹出装盘，将锅底剩余浓汁均匀淋上，撒少许小葱花即可趁热享用。",
      successSignal: "香气浓郁、甜咸适口不发苦。",
    },
  ],

  "green-pepper-pork": [
    {
      phase: "肉丝上浆，青椒切匀",
      text: "180 g 猪里脊顺纹切细丝，加 1 茶匙生抽、1 茶匙淀粉和 1 汤匙水朝一个方向抓匀至吸收，再拌 1/2 茶匙薄油封住水分；180 g 青甜椒去籽切等宽细丝，2 瓣蒜切片。",
      successSignal: "肉丝挂薄浆不滴水，青椒丝干爽均匀。",
    },
    {
      phase: "热锅滑散肉丝先盛出",
      text: "炒锅中火热 2 茶匙油，倒入肉丝立刻用锅铲快速划散，翻炒约 1.5 分钟至肉丝全部变白熟透即盛到干净盘中。",
      successSignal: "肉丝根根分明嫩白、不粘连结块。",
      timerSeconds: 90,
      visual: { illustration: "action-thin-oil", caption: "薄油润锅后再下上浆肉丝，快速划散最不易粘底。", size: "compact" },
    },
    {
      phase: "大火快炒青椒再合炒收香",
      text: "留锅底薄油中小火下蒜片闻香，倒青椒丝加 1/4 茶匙细盐转中大火快炒约 1 分钟至断生翠亮；倒回熟肉丝淋 1 茶匙生抽，大火翻匀 20 秒出锅。",
      successSignal: "青椒脆绿带微香，肉丝滑嫩入味、盘底无积水。",
      tip: "分两次下锅（先滑肉、再炒椒、最后合炒）是家常小炒肉丝嫩且不出水的秘诀。",
      timerSeconds: 80,
      isKeyStep: true,
      keyFocus: "肉丝上浆先滑熟 · 青椒大火快炒合锅",
      visual: { illustration: "green-pepper-pork", caption: "青椒炒肉丝成品：青椒鲜脆、肉丝嫩滑根根分明。", size: "featured" },
    },
    {
      phase: "关火立刻盛盘",
      text: "出锅前尝一口咸淡，趁锅气足立刻盛盘避免余热把青椒焖黄。",
      successSignal: "下饭咸鲜、色泽翠亮。",
    },
  ],

  "garlic-broccoli-shrimp": [
    {
      phase: "虾仁腌底味，西兰花切小朵",
      text: "180 g 鲜虾仁去虾线吸干，拌 1/4 茶匙盐与 1 小撮黑胡椒静置 5 分钟；240 g 西兰花掰切大小接近的小朵洗净，3 瓣大蒜切末。",
      successSignal: "虾仁干爽入底味，西兰花花朵匀称。",
    },
    {
      phase: "沸水焯烫西兰花 60 秒",
      text: "汤锅烧开水下西兰花，中火焯烫 60 秒至色泽转为鲜亮翠绿，用漏勺彻底捞出沥干水分。",
      successSignal: "西兰花翠绿微脆、篮底不再滴水。",
      timerSeconds: 60,
    },
    {
      phase: "蒜香快炒虾仁再合炒西兰花",
      text: "炒锅中小火热 2 茶匙油，下蒜末煸出蒜香，倒虾仁中火翻炒约 1 分钟至全数卷曲变粉红熟透（中心 ≥63°C）；倒入沥干的西兰花淋 1 茶匙生抽，大火翻匀 40 秒出锅。",
      successSignal: "虾仁弹嫩粉红，西兰花脆绿挂蒜香、低油不腻。",
      tip: "蒜末一定要中小火煸香，看到边缘刚微黄就下虾仁降温，避免发苦。",
      timerSeconds: 100,
      isKeyStep: true,
      keyFocus: "西兰花先焯 60 秒 · 虾仁变红即合炒锁鲜",
      visual: { illustration: "garlic-broccoli-shrimp", caption: "蒜蓉西兰花炒虾仁成品：高蛋白低油，色泽鲜明。", size: "featured" },
    },
    {
      phase: "趁热装盘享用",
      text: "关火盛盘，补撒极少黑胡椒提香即可作为主菜或减脂碗配菜。",
      successSignal: "清甜鲜弹、盘底干爽少油。",
    },
  ],

  "scrambled-egg-shrimp": [
    {
      phase: "调水淀粉嫩蛋液",
      text: "3 个鸡蛋打散，加入 2 汤匙饮用水、1/2 茶匙玉米淀粉、1/3 茶匙细盐与 6 g 葱花搅匀无颗粒；140 g 虾仁去线吸干。",
      successSignal: "蛋液丝滑匀亮，水淀粉帮助高温锁水嫩滑。",
    },
    {
      phase: "先煎熟虾仁再拌回蛋液",
      text: "平底锅中火热 1 茶匙油，下虾仁快速翻炒 1 分钟至卷曲变粉红熟透，盛出稍晾 20 秒再拌进蛋液碗中。",
      successSignal: "虾仁完全变粉红弹嫩，避免炒蛋时夹生。",
      timerSeconds: 60,
    },
    {
      phase: "中小火轻推叠成云朵滑蛋",
      text: "锅中补 1 茶匙油转中小火，倒入虾仁蛋液静待 10 秒至边缘微凝，用硅胶铲从外向内缓慢轻推叠层，至蛋液全部凝固且表面光泽润嫩（中心 ≥71°C）立刻关火。",
      successSignal: "滑蛋大块金黄嫩滑，包裹饱满粉红虾仁无焦斑。",
      tip: "不要像炒饭一样碎捣，沿着锅底一铲一铲温柔推叠才滑嫩。",
      timerSeconds: 75,
      isKeyStep: true,
      keyFocus: "虾仁先熟回蛋液 · 中小火轻推叠不炒散",
      visual: { illustration: "scrambled-egg-shrimp", caption: "滑蛋虾仁成品：金黄云朵滑蛋裹着弹嫩虾仁。", size: "featured" },
    },
    {
      phase: "立刻滑盘趁热吃",
      text: "利用锅体倾斜把滑蛋整片滑入温热餐盘，趁最嫩时享用。",
      successSignal: "湿润鲜嫩、完全熟透。",
    },
  ],

  "cold-shredded-chicken": [
    {
      phase: "鸡胸片薄，小火焖煮锁嫩",
      text: "220 g 鸡胸肉平片成 1.5 cm 均匀薄片，冷水加 2 片姜下锅烧开，转最小火加盖微沸焖煮 8 分钟，测最厚处中心 ≥74°C 后捞出放温。",
      successSignal: "鸡肉中心安全熟透且内部湿润不发白发柴。",
      timerSeconds: 480,
    },
    {
      phase: "备脆黄瓜与酸鲜凉拌汁",
      text: "180 g 黄瓜洗净切细丝，2 瓣蒜切末；小碗拌匀 2 茶匙生抽、2 茶匙米醋、1/2 茶匙香油、蒜末和 1 汤匙凉白开。",
      successSignal: "凉拌汁酸香平衡，黄瓜爽脆干爽。",
    },
    {
      phase: "顺纹手撕拌匀撒芝麻",
      text: "待鸡胸温凉不烫手时顺纹理撕成细丝，放入大碗与黄瓜丝混合，淋入凉拌汁撒 1 茶匙熟白芝麻轻拌均匀。",
      successSignal: "鸡丝根根挂汁、低油爽口，特别适合减脂与夏日。",
      tip: "鸡胸一定等放温再拌黄瓜，热拌会让黄瓜发蔫出水。",
      isKeyStep: true,
      keyFocus: "薄片微沸焖熟不发柴 · 温凉再拌保脆爽",
      visual: { illustration: "cold-shredded-chicken", caption: "手撕鸡丝拌黄瓜成品：高蛋白低油、清脆开胃。", size: "featured" },
    },
    {
      phase: "装盘即食",
      text: "盛盘即可享用，喜欢微辣可额外滴几滴辣椒油或加少量小米辣。",
      successSignal: "清爽不腻、饱腹感强。",
    },
  ],

  "celery-lily-shrimp": [
    {
      phase: "备齐西芹、泡发木耳与虾仁",
      text: "10 g 干黑木耳冷水泡发去硬根撕小朵；200 g 西芹削去外皮老筋斜切薄片；150 g 虾仁去线吸干加 1 小撮黑胡椒抓匀；2 瓣蒜切片。",
      successSignal: "西芹去筋薄片整齐，木耳舒展干净。",
    },
    {
      phase: "西芹与木耳焯水 45 秒",
      text: "沸水下西芹片和黑木耳焯 45 秒捞出彻底沥干（木耳焯水还能防止炒制时受热爆响溅油）。",
      successSignal: "西芹碧绿脆亮，木耳无滴水。",
      timerSeconds: 45,
    },
    {
      phase: "薄油蒜香快炒合锅",
      text: "炒锅中小火热 2 茶匙油，下蒜片闻香后放入虾仁中火炒约 45 秒至卷曲变粉红（中心 ≥63°C）；倒入西芹和木耳加 1/3 茶匙细盐大火快炒 45 秒出锅。",
      successSignal: "三样食材色泽分明、爽脆鲜弹、锅底几乎无余油。",
      tip: "全程控制在 2 分钟内快炒出锅，西芹才清脆不出水。",
      timerSeconds: 90,
      isKeyStep: true,
      keyFocus: "木耳焯水防崩油 · 90 秒快炒保清脆",
      visual: { illustration: "celery-lily-shrimp", caption: "西芹木耳炒虾仁成品：清脆爽口、少油高蛋白。", size: "featured" },
    },
    {
      phase: "盛盘上桌",
      text: "关火盛盘，清淡脆鲜，配杂粮饭或当减脂主菜都很舒服。",
      successSignal: "脆嫩清甜、盐味轻盈。",
    },
  ],

  "braised-eggplant-mince": [
    {
      phase: "茄子盐腌挤水，调好碗汁",
      text: "280 g 长茄子切滚刀块，拌 1/3 茶匙细盐静置 8 分钟杀出水分，再用双手轻挤干；小碗调匀 2 茶匙生抽、1/2 茶匙老抽、1/2 茶匙糖、1 茶匙淀粉和 90 mL 水。",
      successSignal: "茄子手感变软且挤出淡褐汁水，入锅不再狂吸油。",
    },
    {
      phase: "先煎熟猪绞肉盛出",
      text: "炒锅中小火热 1 茶匙油，下 100 g 猪绞肉压薄煎熟至中心 ≥71°C 后铲散盛盘备用。",
      successSignal: "肉末干香熟透、颗粒分明。",
      timerSeconds: 120,
    },
    {
      phase: "少油煎软茄子再淋汁焖收",
      text: "补 2 茶匙油中火煎炒挤干的茄子约 4 分钟至边缘微金、内部绵软；下 3 瓣蒜末炒香并倒回肉末，淋搅匀的碗汁转小火轻翻收浓 2 分钟。",
      successSignal: "茄子绵软油亮但不腻口，每块都挂满肉末酱汁。",
      tip: "用盐杀水 + 挤干能让用油量从半碗降到 1 汤匙，照样香软下饭。",
      timerSeconds: 300,
      isKeyStep: true,
      keyFocus: "盐腌挤水少油不腻 · 提前碗汁小火挂浆",
      visual: { illustration: "braised-eggplant-mince", caption: "少油肉末烧茄子成品：红亮绵软、下饭不油腻。", size: "featured" },
    },
    {
      phase: "撒葱花装盘",
      text: "关火盛盘撒葱花，拌米饭非常香。",
      successSignal: "酱汁浓亮、茄子软糯入味。",
    },
  ],

  "avocado-egg-salad": [
    {
      phase: "沸水煮 9 分钟全熟蛋",
      text: "小汤锅水开后用勺轻放 2 个鸡蛋，中小火煮 9 分钟至蛋白蛋黄完全凝固，捞出浸冷水 2 分钟更好剥壳，对半切开。",
      successSignal: "蛋壳完整好剥，切开蛋黄紧实金黄无青边。",
      timerSeconds: 540,
    },
    {
      phase: "甩干叶菜，调柠檬油醋汁",
      text: "120 g 混合沙拉叶与 100 g 圣女果洗净彻底沥干/甩干，圣女果切半；1 个熟牛油果去核切片；2 茶匙橄榄油、2 茶匙柠檬汁、1/4 茶匙盐与 1 小撮黑胡椒搅匀。",
      successSignal: "沙拉叶干爽脆挺，油醋汁微乳化清香。",
    },
    {
      phase: "分层摆碗并现淋油醋汁",
      text: "大碗先铺蓬松沙拉叶，分区码放牛油果片、圣女果、60 g 熟甜玉米粒与水煮蛋，吃前淋油醋汁轻拌。",
      successSignal: "色彩明快清新，零油烟 14 分钟搞定标准控体重轻食碗。",
      tip: "牛油果切开后立刻淋几滴柠檬汁，能保持翠绿不易氧化发黑。",
      isKeyStep: true,
      keyFocus: "叶菜彻底沥干 · 牛油果现切淋柠檬防氧化",
      visual: { illustration: "avocado-egg-salad", caption: "牛油果水煮蛋轻食碗成品：均衡高纤、清爽控体重。", size: "featured" },
    },
    {
      phase: "撒黑胡椒即食",
      text: "顶部现磨少量黑胡椒即可享用，饱腹轻盈不犯困。",
      successSignal: "清脆绵密、酸香平衡。",
    },
  ],

  "garlic-herb-salmon": [
    {
      phase: "彻底按干水分并抹香草盐",
      text: "260 g 三文鱼排用厨房纸彻底按干表面（尤其是鱼皮面），两面轻抹 1/3 茶匙细盐、1/4 茶匙黑胡椒和 1/2 茶匙干迷迭香；3 瓣蒜拍松。",
      successSignal: "鱼皮干爽不湿滑，香料分布均匀。",
    },
    {
      phase: "鱼皮朝下中小火煎出脆皮",
      text: "平底锅热 1 茶匙橄榄油，鱼皮朝下入锅用铲轻压 20 秒防拱起，中小火耐心煎约 4 分钟不要来回翻动，观察侧面鱼肉泛白熟至约一半高度。",
      successSignal: "鱼皮金黄酥脆、轻推不粘锅底。",
      timerSeconds: 240,
      visual: { illustration: "action-thin-oil", caption: "薄油入锅、鱼皮朝下定型煎脆后再翻面。", size: "compact" },
    },
    {
      phase: "翻面增蒜香，测中心 63°C 立刻出锅",
      text: "翻面后投入拍松大蒜，中小火再煎 2–3 分钟；温度计探最厚处中心达到 63°C 立即离锅装盘，淋 2 茶匙鲜柠檬汁。",
      successSignal: "鱼皮酥脆、鱼肉粉嫩爆汁，叉子轻拨自然分层。",
      tip: "三文鱼煎过头会发干变柴，测到 63°C 立刻离锅利用余热刚刚好。",
      timerSeconds: 150,
      isKeyStep: true,
      keyFocus: "鱼皮先煎脆 · 测温 63°C 锁汁离锅",
      visual: { illustration: "garlic-herb-salmon", caption: "蒜香迷迭香煎三文鱼成品：外酥里嫩、优质高蛋白。", size: "featured" },
    },
    {
      phase: "静置 1 分钟配蔬菜享用",
      text: "出锅静置 1 分钟再切，配一点焯西兰花或沙拉就是一顿高颜值减脂正餐。",
      successSignal: "油润鲜嫩、柠檬香草清新解腻。",
    },
  ],

  "japanese-curry-chicken": [
    {
      phase: "鸡肉蔬菜切等大块",
      text: "240 g 去骨鸡腿肉吸干切 3 cm 块；100 g 洋葱切条，160 g 土豆与 100 g 胡萝卜去皮切滚刀块；备好 2 块日式咖喱块。",
      successSignal: "块头匀称，煮后口感整齐不碎。",
    },
    {
      phase: "炒软洋葱再炒鸡块蔬菜",
      text: "炖锅中小火热 2 茶匙油，先把洋葱炒约 2 分钟至软透明出甜香，投入鸡腿块炒至表面变白，再下土豆与胡萝卜翻炒 1 分钟。",
      successSignal: "洋葱散发甜香，鸡块表面收紧断生。",
      timerSeconds: 210,
    },
    {
      phase: "炖透食材后先关火融咖喱块",
      text: "加 450 mL 热水烧开撇沫，转中小火加盖炖 14 分钟至土豆胡萝卜筷子轻松穿透、鸡块中心 ≥74°C；**先彻底关火**放入 2 块咖喱块搅拌至完全融化，再开最小火贴底轻搅 3 分钟收浓。",
      successSignal: "咖喱酱丝滑光亮挂勺、完全不糊底，鸡肉软嫩入味。",
      tip: "先关火化咖喱块再开最小火收浓，是零糊锅的关键铁律。",
      timerSeconds: 840,
      isKeyStep: true,
      keyFocus: "先炖透食材 · 关火化开咖喱块再小火收浓",
      visual: { illustration: "japanese-curry-chicken", caption: "日式土豆胡萝卜咖喱鸡成品：温润浓香、拌饭神器。", size: "featured" },
    },
    {
      phase: "配热米饭盛盘",
      text: "浅盘一侧盛热米饭、另一侧浇满满一勺咖喱鸡块即可享用。",
      successSignal: "香浓顺滑、老少皆宜。",
    },
  ],

  "gyudon-beef-bowl": [
    {
      phase: "肥牛速焯 15 秒去血沫",
      text: "120 g 洋葱顺纹切 5 mm 宽条；小汤锅水沸后把 220 g 肥牛卷快速烫 15 秒至刚变色立刻捞出沥干，去除血沫和多余油脂。",
      successSignal: "肥牛干爽去腥，后续煮出的汤汁清亮。",
      timerSeconds: 15,
    },
    {
      phase: "甜鲜汤汁先焖软洋葱",
      text: "平底锅加入 2 汤匙生抽、1 汤匙味淋、1 茶匙糖与 160 mL 水煮沸，放入洋葱条转中小火加盖焖 5 分钟至洋葱彻底柔软透明。",
      successSignal: "洋葱吸足甜鲜酱汁、毫无辛辣感。",
      timerSeconds: 300,
    },
    {
      phase: "铺入肥牛煮 2 分钟挂汁盖饭",
      text: "将焯过的肥牛均匀铺在软洋葱上，中火敞盖同煮 2 分钟至完全熟透入味，保留约三分之一汤汁直接连肉带汁盖在 2 碗热米饭上。",
      successSignal: "肥牛软嫩不柴，每粒米饭都沾上甜鲜牛肉汁。",
      tip: "肥牛已焯过水，在汤汁里煮 2 分钟足够入味，久煮会变硬。",
      timerSeconds: 120,
      isKeyStep: true,
      keyFocus: "肥牛 15 秒速焯去腥 · 洋葱先焖软再合煮 2 分钟",
      visual: { illustration: "gyudon-beef-bowl", caption: "日式洋葱肥牛饭成品：16 分钟快手鲜甜盖饭。", size: "featured" },
    },
    {
      phase: "撒葱花开动",
      text: "撒 8 g 葱花趁热拌匀享用，配一碗味噌豆腐汤就是完整日式定食。",
      successSignal: "鲜甜下饭、零油烟快手。",
    },
  ],

  "cold-tofu-hiyayakko": [
    {
      phase: "选用即食内酯豆腐沥水切块",
      text: "打开 1 盒标注可即食的 300 g 内酯豆腐，倒掉盒内水并用厨房纸轻吸表面，平稳倒扣在浅盘上划成 4–6 块。",
      successSignal: "豆腐完整冰凉如布丁，盘底干爽无积水。",
    },
    {
      phase: "备极细葱花与姜泥",
      text: "10 g 小葱切极细葱花，8 g 生姜去皮磨成细腻姜泥，备好 3 g 木鱼花。",
      successSignal: "配料细碎清新，香气层次分明。",
    },
    {
      phase: "叠放配料并吃前现淋酱油",
      text: "在冰凉豆腐顶端依次堆放姜泥、葱花与蓬松木鱼花，上桌前淋 2 茶匙生抽与 1/2 茶匙香油即成。",
      successSignal: "零开火 6 分钟完成，豆香清新、低卡高蛋白。",
      tip: "务必选盒装标注可即食的杀菌豆腐；菜场散装豆腐请先蒸热 5 分钟放凉后再拌。",
      isKeyStep: true,
      keyFocus: "零开火 6 分钟 · 吃前现淋酱油保鲜不积水",
      visual: { illustration: "cold-tofu-hiyayakko", caption: "日式葱姜冷奴豆腐成品：清凉嫩滑、绝佳减脂配菜。", size: "featured" },
    },
    {
      phase: "用勺舀食",
      text: "用汤勺连同姜泥、葱花与鲜酱汁一起舀入口中，清爽解腻。",
      successSignal: "滑嫩鲜爽、负担极低。",
    },
  ],

  "salt-grilled-mackerel": [
    {
      phase: "划花刀抹盐，磨好白萝卜泥",
      text: "240 g 去刺青花鱼柳吸干，鱼皮面斜划 2–3 道浅刀防卷曲，匀抹 1/3 茶匙细盐静置 6 分钟后再按干渗水；80 g 白萝卜磨泥轻挤水。",
      successSignal: "鱼皮干爽挺括，萝卜泥细腻爽口。",
    },
    {
      phase: "极少薄油煎脆鱼皮",
      text: "平底锅只刷 1/2 茶匙薄油，鱼皮朝下中小火耐心慢煎约 4 分钟至鱼皮金黄酥脆（青花鱼自身会析出优质鱼油）。",
      successSignal: "鱼皮滋滋焦香、金黄酥脆不粘锅。",
      timerSeconds: 240,
    },
    {
      phase: "翻面煎至中心 63°C，配萝卜泥柠檬",
      text: "翻面再中小火煎 3 分钟，测鱼肉最厚处中心 ≥63°C 盛盘；一旁放白萝卜泥滴 1/2 茶匙生抽，搭配新鲜柠檬瓣。",
      successSignal: "外酥里嫩、鱼油香气浓郁，配萝卜泥柠檬丝毫不腻。",
      tip: "青花鱼富含 Omega-3 且自带油脂，千万别倒大滩油去煎。",
      timerSeconds: 180,
      isKeyStep: true,
      keyFocus: "几乎免油煎鱼皮 · 配白萝卜泥与柠檬清爽解腻",
      visual: { illustration: "salt-grilled-mackerel", caption: "盐煎青花鱼成品：金黄焦脆、日式高蛋白健康鱼。", size: "featured" },
    },
    {
      phase: "挤柠檬趁热享用",
      text: "吃前挤几滴鲜柠檬汁，夹鱼肉沾萝卜泥配米饭或轻食沙拉非常棒。",
      successSignal: "鲜香紧实、清润不腥。",
    },
  ],

  "chawanmushi-shrimp": [
    {
      phase: "虾仁预烫，蛋液过筛去泡",
      text: "4 只鲜虾仁去线沸水烫 30 秒变色备用，2 朵鲜香菇切片。2 个鸡蛋打散加 220 mL 常温饮用水、1 茶匙生抽、1/2 茶匙味淋、1/4 茶匙盐轻搅匀后过细筛 1 遍。",
      successSignal: "蛋液清透细滑几乎无浮沫。",
    },
    {
      phase: "装杯加盖防蒸汽滴水",
      text: "两只耐热茶杯底放香菇片与 2 只虾，缓缓倒入蛋液（留 2 只虾和 2 片香菇最后放顶面），杯口盖小碟防止锅盖冷凝水滴成坑洞。",
      successSignal: "杯面平静光滑，封盖稳妥。",
    },
    {
      phase: "中小火柔蒸 12 分钟出镜面嫩感",
      text: "蒸锅水沸后立刻转中小火，放入茶杯加盖蒸 9 分钟至表面刚定型；轻轻放上装饰虾仁和香菇片再盖蒸 3 分钟，测中心 ≥71°C 关火取出。",
      successSignal: "表面如镜面光滑无蜂窝孔，勺舀颤巍巍像嫩布丁。",
      tip: "茶碗蒸成败全在火候：水沸后一定转中小火柔蒸，大火必然起蜂窝。",
      timerSeconds: 720,
      isKeyStep: true,
      keyFocus: "过筛去泡 + 杯口加盖 · 中小火柔蒸镜面无蜂窝",
      visual: { illustration: "chawanmushi-shrimp", caption: "日式鲜虾香菇茶碗蒸成品：嫩滑鲜美、极低卡暖胃。", size: "featured" },
    },
    {
      phase: "温热舀食",
      text: "略放 1 分钟防烫口，鲜甜暖胃又几乎零油脂。",
      successSignal: "细嫩鲜甜、中心完全凝固。",
    },
  ],
};
