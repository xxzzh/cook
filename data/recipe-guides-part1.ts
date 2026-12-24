export type StepVisual = {
  illustration: string;
  caption: string;
  size: "featured" | "compact";
};

export type GuideStep = {
  phase: string;
  text: string;
  successSignal: string;
  tip?: string;
  timerSeconds?: number;
  isKeyStep?: boolean;
  keyFocus?: string;
  visual?: StepVisual;
};

/**
 * 第一批（21 道）：传统家常菜（10 道）+ 入门基础菜（9 道）+ 组合菜（前 2 道）
 * 严格保证：所有配图均与本道菜真实食材 100% 一致，绝不混用无关食材图片。
 */
export const recipeGuidesPart1: Record<string, readonly GuideStep[]> = {
  "blanched-choy-sum": [
    {
      phase: "菜心洗净切配",
      text: "菜心用流动清水逐根洗净泥沙，切去底部 1–2 cm 较老的硬根；特别粗壮的菜梗从中间纵剖成两半，让整盘菜梗粗细尽量一致，受热才能同步。",
      successSignal: "菜梗粗细接近，叶片无泥沙残留。",
    },
    {
      phase: "提前调白灼汁",
      text: "取一只小碗，倒入 2 茶匙生抽与 1 汤匙饮用水拌匀，旁边备好 1/2 茶匙香油，避免等下菜心出锅手忙脚乱。",
      successSignal: "淋汁提前调好放在灶台顺手位置。",
    },
    {
      phase: "沸水先梗后叶焯烫",
      text: "汤锅加 1 L 水大火彻底烧沸。用长柄漏勺托着菜心，分两次贴近水面入锅：先把粗梗浸入沸水约 15 秒，再把叶片全部压入水中；待锅内重新沸腾后开始计时，到点夹一根最粗的菜梗检查脆嫩度，达标立刻关火。",
      successSignal: "叶片转翠绿变软，筷子能轻松扎进最粗菜梗且仍有轻微脆弹阻力。",
      tip: "分两次焯水能防止水温骤降把菜心焖黄；从复沸开始计时，勿凭感觉久煮。",
      timerSeconds: 90,
      isKeyStep: true,
      keyFocus: "先梗后叶 · 复沸计时 90 秒保脆嫩",
    },
    {
      phase: "捞出彻底沥干",
      text: "关火后立即用长柄漏勺把菜心捞起，在锅上方多停 10 秒抖掉多余水分，再整齐码入干净长盘中，避免盘底积水冲淡白灼汁。",
      successSignal: "菜心色泽鲜亮，盘底几乎没有残留沸水。",
    },
    {
      phase: "淋汁点香油上桌",
      text: "将提前调好的生抽白灼汁均匀淋在菜心表面，最后轻点 1/2 茶匙香油提香，趁热端上餐桌。",
      successSignal: "盘底只有薄薄一层鲜亮淋汁，入口清甜脆嫩。",
      visual: {
        illustration: "blanched-choy-sum",
        caption: "白灼菜心成品状态：菜梗翠绿挺括、盘底仅留浅浅一层白灼汁。",
        size: "featured",
      },
    },
  ],

  "hot-sour-shredded-potatoes": [
    {
      phase: "切稳平面再切丝",
      text: "土豆洗净去皮，先切下一薄片造出平整底面，让平面稳稳贴在防滑砧板上；横切成约 3 mm 均匀薄片，每次只叠放 2–3 片改刀切成粗细一致的土豆丝。",
      successSignal: "土豆在砧板上不打滑，绝大多数土豆丝粗细接近。",
    },
    {
      phase: "淘去淀粉并彻底沥干",
      text: "土豆丝放入清水中快速淘洗 1–2 遍洗掉表面多余淀粉，捞入沥水篮充分沥干，再用厨房纸轻按吸去表面明水；干辣椒切段去籽备用。",
      successSignal: "土豆丝根根分明不发黏，篮底不再滴水。",
      tip: "洗去表面淀粉是土豆丝爽脆不糊锅的关键，吸干水分能防止下锅爆油。",
    },
    {
      phase: "中小火呛香辣椒",
      text: "炒锅倒入 2 茶匙食用油，开中小火加热至油面轻晃流动、未冒烟，下干辣椒段轻翻 3–5 秒，刚闻到辛香立即准备下主料。",
      successSignal: "辣椒微香且颜色保持暗红不焦黑。",
      visual: {
        illustration: "action-thin-oil",
        caption: "锅底薄油流动未冒烟时下辣椒呛香，避免油温过高炸苦。",
        size: "compact",
      },
    },
    {
      phase: "中火快炒至透明微弯",
      text: "滑入沥干的土豆丝，转中火持续翻炒 2 分半钟，让土豆丝均匀受热；快到点时挑一根最粗的尝或折一下，确认无生硬粉芯。",
      successSignal: "土豆丝略呈半透明状、夹起微弯不折断，咬下脆嫩无生芯。",
      tip: "不要频繁加水焖煮，保持中火翻动才能炒出脆爽口感。",
      timerSeconds: 150,
      isKeyStep: true,
      keyFocus: "中火快炒 · 略透明脆嫩即调味",
      visual: {
        illustration: "hot-sour-shredded-potatoes",
        caption: "关键成品与火候参考：土豆丝略透明、根根爽脆不糊锅。",
        size: "featured",
      },
    },
    {
      phase: "临出锅加盐烹醋",
      text: "确认土豆丝熟透脆嫩后，撒入 1/4 茶匙细盐翻匀，沿锅边淋入 2 茶匙米醋激发酸香，快速翻拌 5 秒立即关火盛盘。",
      successSignal: "酸香清爽扑鼻，盘底无多余积汁。",
    },
  ],

  "scallion-braised-tofu": [
    {
      phase: "豆腐切片吸干、备葱调汁",
      text: "板豆腐切约 1 cm 厚片，平铺在厨房纸上轻按吸干两面水分。大葱切 3 cm 短段，葱白与葱绿分开；小碗里拌匀 2 茶匙生抽、1/2 茶匙糖与 80 mL 饮用水。",
      successSignal: "豆腐表面干爽无水珠，葱白、葱绿与碗汁各自备齐。",
      visual: {
        illustration: "action-dry-tofu",
        caption: "用厨房纸吸干豆腐表面水分，下锅不易溅油也更易煎出薄壳。",
        size: "compact",
      },
    },
    {
      phase: "中小火两面煎至浅金",
      text: "平底锅冷锅加 1 汤匙油，中小火热油后单层排入豆腐片；耐心煎到底面能被锅铲轻松推动且呈浅金薄壳再逐片翻面，煎好另一面后先盛入干净盘中。",
      successSignal: "豆腐两面呈均匀浅金壳，整片完整不碎裂。",
      isKeyStep: true,
      keyFocus: "单层慢煎 · 轻推不粘再翻面",
      visual: {
        illustration: "action-tofu-crust",
        caption: "先用锅铲轻试底部：整片可轻松滑动并呈浅金色再翻面。",
        size: "featured",
      },
    },
    {
      phase: "小火煸香葱白",
      text: "利用锅底余下的薄油转小火，放入葱白段慢慢翻炒至边缘微金、释放浓郁葱香，切勿大火爆黑。",
      successSignal: "葱白变软微金、葱香浓郁无焦苦味。",
    },
    {
      phase: "回锅焖烧入味",
      text: "将煎好的豆腐轻轻放回锅中，确认锅底无积油后沿锅边缓缓倒入调好的葱烧汁，保持小火微沸焖烧约 3 分钟，中途轻推翻面一次让豆腐吸汁透热。",
      successSignal: "酱汁微沸略微收浓，豆腐中心热透且表面均匀挂汁。",
      timerSeconds: 180,
    },
    {
      phase: "撒葱绿收尾盛盘",
      text: "锅底尚留少量流动浓汁时撒入葱绿段，轻晃锅身拌匀，关火装盘。",
      successSignal: "豆腐饱满完整、葱绿清香点缀，汤汁润泽不干锅。",
      visual: {
        illustration: "scallion-braised-tofu",
        caption: "葱烧豆腐成品状态：两面金黄挂汁，葱段翠绿柔软。",
        size: "compact",
      },
    },
  ],

  "mapo-tofu": [
    {
      phase: "豆腐切块与生熟分区备料",
      text: "嫩豆腐切约 2 cm 见方小块。将姜末、2 茶匙豆瓣酱、花椒粉按顺序排在手边；用 2 汤匙饮用水调开 1 茶匙玉米淀粉。猪绞肉单独放在生食区，准备干净的熟食出菜盘。",
      successSignal: "开火前所有配料与水淀粉排齐，生肉与豆腐、熟盘完全隔离。",
    },
    {
      phase: "先煎透绞肉并测温铲散",
      text: "平底锅加 2 茶匙油中小火加热，放入猪绞肉压成厚度均匀的小饼两面煎熟；用干净食品温度计从侧面测最厚处中心达到 71°C 后，再铲散成颗粒拨到锅边。",
      successSignal: "肉末先达 71°C 安全中心温度，铲散后粒粒分明。",
      tip: "先成片煎熟测温再铲散，既容易确认安全熟度，又能逼出肉香。",
    },
    {
      phase: "小火炒香豆瓣与微沸焖豆腐",
      text: "在锅底薄油里用小火短炒姜末和豆瓣酱，一闻到红油豆香立即倒入余下的 120 mL 水并轻轻滑入嫩豆腐。微沸后用锅铲背面沿锅底轻推防粘，小火咕嘟煮 3 分钟让豆腐入味透热。",
      successSignal: "汤色红亮持续冒小泡，豆腐保持整块不碎、中心透热。",
      timerSeconds: 180,
      isKeyStep: true,
      keyFocus: "铲背轻推 · 小火微沸保持豆腐整块",
      visual: {
        illustration: "action-mapo-simmer",
        caption: "保持柔和微沸，用铲背从锅底轻推，不要大力翻搅以免碎豆腐。",
        size: "featured",
      },
    },
    {
      phase: "分次淋水淀粉勾薄芡",
      text: "把水淀粉重新搅匀（防沉底），沿着锅边绕圈淋入，用铲背轻推至汤汁重新冒泡变清亮，能薄薄挂在豆腐表面即可关火。",
      successSignal: "红亮汤汁浓稠适中、仍有流动性，均匀包裹每块豆腐。",
    },
    {
      phase: "离火撒花椒粉装盘",
      text: "关火后按个人口味撒一小撮花椒粉激出麻香，轻推盛入干净深盘。",
      successSignal: "麻辣鲜香层次分明，豆腐完整嫩滑。",
      visual: {
        illustration: "mapo-tofu",
        caption: "家常麻婆豆腐成品：豆腐方正嫩滑、红汁油润挂芡。",
        size: "compact",
      },
    },
  ],

  "three-earth-vegetables": [
    {
      phase: "三种蔬菜切块与调碗汁",
      text: "土豆去皮切滚刀小块，茄子切大小接近的块，青甜椒擦干去籽切块，三样分别放置。小碗里用 3 汤匙饮用水、2 茶匙生抽与 1 茶匙玉米淀粉搅匀备用。",
      successSignal: "土豆、茄子、青椒分盘摆齐，青椒表面无水珠，碗汁搅匀无干粉。",
    },
    {
      phase: "土豆先焯煮至熟软吸干",
      text: "汤锅烧沸 800 mL 水，放入土豆块煮约 4 分钟至筷子可轻松扎入但保持完整；捞出沥水，并用厨房纸吸去表面水分，大幅减少后续用油。",
      successSignal: "最大块土豆中心无硬芯且不散，表面干爽不滴水。",
      timerSeconds: 240,
      tip: "家庭少油版地三鲜的核心秘诀：土豆先煮熟再少油煎，外焦里糯还不油腻。",
    },
    {
      phase: "分批少油煎金土豆与煎软茄子",
      text: "炒锅分次放油开中火：先单层铺入土豆块煎到边缘浅金盛出；再补少量油单层铺茄子块，耐心煎至茄肉压下去绵软微金后盛出。",
      successSignal: "土豆表层微焦金黄，茄子内部完全绵软不发白。",
      isKeyStep: true,
      keyFocus: "分批单层少油煎 · 各自熟透再合锅",
      visual: {
        illustration: "three-earth-vegetables",
        caption: "成品火候参考：土豆与茄子表层微金软糯，青椒保持鲜绿脆嫩。",
        size: "featured",
      },
    },
    {
      phase: "快炒青椒并合锅裹汁",
      text: "用锅底余下薄油中火炒青椒约 30 秒至脆嫩，倒回煎好的土豆和茄子翻匀；转小火，将沉淀的碗汁重新搅匀后沿锅边淋入，翻炒至酱汁透亮裹匀立即关火。",
      successSignal: "三样食材均热透，青椒翠绿脆嫩，薄汁紧裹不积水。",
    },
  ],

  "steamed-egg-custard": [
    {
      phase: "按比例打蛋、加水过筛",
      text: "碗中打散 2 个鸡蛋，加入 150 mL 常温饮用水（约蛋液 1.5 倍水量）轻搅均匀，用细筛网过滤倒入耐热浅碗撇去浮沫，上面扣一只耐热小盘（或留微缝）防蒸馏水滴落。",
      successSignal: "蛋液表面平整几乎无气泡，浅碗受热均匀。",
    },
    {
      phase: "烧开蒸锅并准备隔热工具",
      text: "蒸锅加约 700 mL 足量水（确保水面低于蒸架），大火烧沸至稳定冒大汽；将干燥隔热手套和提盘夹放在灶台顺手处。",
      successSignal: "蒸锅持续稳定出汽，防烫工具齐备。",
      visual: {
        illustration: "action-steamer-tools",
        caption: "提前备好干燥隔热手套与提盘夹，放取热碗更稳更安全。",
        size: "compact",
      },
    },
    {
      phase: "上汽后恒温蒸 8 分钟",
      text: "戴干燥隔热手套用提盘夹稳稳放入蛋碗，盖上锅盖，待锅盖边缘重新稳定冒出蒸汽时开始计时 8 分钟，保持中小火稳定出汽避免猛火蜂窝。",
      successSignal: "蒸汽平稳不干锅，到点后向远离脸部一侧掀盖。",
      timerSeconds: 480,
      isKeyStep: true,
      keyFocus: "稳定出汽起计时 · 中小火防蜂窝",
      visual: {
        illustration: "steamed-egg-custard",
        caption: "完美蒸水蛋状态：表面如镜面般光滑细嫩、无蜂窝孔洞。",
        size: "featured",
      },
    },
    {
      phase: "测温确认凝固并淋汁撒葱",
      text: "用食品温度计轻探蛋羹中心确认达到 71°C 且无流动生蛋液后关火，用提盘夹取出；表面淋 1/2 茶匙生抽，撒上洗净切细的葱花即可分食。",
      successSignal: "轻晃碗身蛋羹微微轻颤，舀开内部嫩滑无液态生蛋浆。",
    },
  ],

  "sweet-sour-lotus-root": [
    {
      phase: "莲藕洗孔切片、调糖醋汁",
      text: "莲藕洗净去皮，切去两头后仔细冲洗藕孔内的泥沙；在稳固砧板上切成约 3 mm 厚均匀圆片。小碗里拌匀 2 茶匙米醋、1 茶匙糖、1 汤匙水与 1 小撮盐，先尝一下酸甜起点。",
      successSignal: "藕孔干净无泥，切片厚薄一致，碗汁糖粒基本化开。",
    },
    {
      phase: "沸水焯煮至透热爽脆",
      text: "汤锅烧开 1 L 水，用漏勺分次送入藕片；待水重新沸腾后计时煮约 4 分钟，捞出最厚一片用筷子检查能扎透且口感脆嫩，随即关火捞出彻底沥干。",
      successSignal: "藕片边缘微透明、中心无生硬涩味，咬下脆爽。",
      timerSeconds: 240,
      isKeyStep: true,
      keyFocus: "复沸煮 4 分钟 · 查最厚一片透热脆嫩",
      visual: {
        illustration: "sweet-sour-lotus-root",
        caption: "糖醋藕片成品参考：藕片洁白脆爽，薄薄挂着酸甜清亮汁。",
        size: "featured",
      },
    },
    {
      phase: "拌汁试味并微调酸甜",
      text: "沥干的藕片趁温热拌入糖醋汁；夹起一片稍放凉试味，若觉得偏酸只补少量糖，若偏甜只补少量醋，一次只调一个方向，拌匀即可装盘。",
      successSignal: "每片莲藕薄薄裹汁，酸甜平衡开胃。",
    },
  ],

  "napa-vermicelli": [
    {
      phase: "泡粉条、分切白菜帮与叶",
      text: "干红薯粉条按包装说明用温水提前泡软备用。大白菜洗净，把厚实的菜帮纵切窄条、嫩菜叶手撕或切宽段分开放置；姜切薄片。",
      successSignal: "菜帮与菜叶分开，粉条已按说明处理妥当。",
    },
    {
      phase: "煸香姜片并先炒软菜帮",
      text: "汤锅冷锅加 1 茶匙油，中小火下姜片煸出香味，先下大白菜帮翻炒约 1 分钟至边缘微微透亮，再加入 650 mL 饮用水和 2 茶匙生抽大火煮沸。",
      successSignal: "姜香释放，汤锅煮开后菜帮开始变软。",
    },
    {
      phase: "转小火微沸炖煮粉条与菜叶",
      text: "将火调至水面持续冒小泡的微沸状态，下入泡好的粉条和白菜叶，炖煮约 6 分钟；中途用长柄勺从锅底轻推两次防粉条粘锅。",
      successSignal: "粉条变得透明柔韧无硬芯，菜叶软滑吸满汤汁。",
      tip: "不同粗细粉条熟度不同，以咬断无白芯为准，注意保持足够汤量防干锅。",
      timerSeconds: 360,
      isKeyStep: true,
      keyFocus: "微沸小泡慢炖 · 中途轻推防粘锅",
      visual: {
        illustration: "napa-vermicelli",
        caption: "白菜炖粉条成品状态：粉条晶莹爽滑、白菜帮软透、汤汁充盈。",
        size: "featured",
      },
    },
    {
      phase: "试味关火、长柄勺盛汤",
      text: "用干净小勺舀一口汤稍凉试味（必要时补极少盐），关火后把碗稳放台面，用长柄汤勺分盛上桌。",
      successSignal: "汤鲜温润，粉条弹滑不坨。",
    },
  ],

  "gongbao-chicken": [
    {
      phase: "备葱段碗汁，独立切鸡丁",
      text: "先切好 30 g 大葱段、干辣椒段，并在小碗中调匀 2 茶匙生抽、2 茶匙米醋、1 茶匙糖和 1 汤匙水。随后换生食砧板将去骨鸡腿肉切成约 1.5 cm 均匀小丁（不冲洗生鸡），旁边放好熟食专用盘与夹具。",
      successSignal: "生鸡丁、调汁、花生与熟食盛盘分区明确，互不交叉。",
      visual: {
        illustration: "action-prep-zones",
        caption: "生熟分区示范：生鸡肉与熟食盘、熟食夹具各自独立。",
        size: "compact",
      },
    },
    {
      phase: "单层快炒鸡丁并测温达标",
      text: "炒锅中火热半份油，把鸡丁铺成单层翻炒（份量多时分两批，避免叠堆出水）；用干净温度计测每批最厚几块中心达到 74°C 后，换熟食夹夹入干净碗中。",
      successSignal: "鸡丁表层微金、每批最厚处中心至少 74°C。",
      isKeyStep: true,
      keyFocus: "单层分批炒 · 测温 ≥74°C 先盛出",
      visual: {
        illustration: "action-thermometer",
        caption: "从最厚鸡肉块侧面插入温度计，确认达到 74°C 再盛出。",
        size: "featured",
      },
    },
    {
      phase: "中小火爆香葱白干辣椒并合锅挂汁",
      text: "锅内留余下薄油转中小火，炒大葱段与干辣椒至刚闻到糊辣葱香；立刻倒回熟鸡丁，沿锅边淋入搅匀的宫保汁快速翻炒约 30 秒，让酱汁均匀裹住每粒鸡丁。",
      successSignal: "葱段软而不焦，鸡丁表面红亮挂汁、重新透热。",
    },
    {
      phase: "关火拌入熟花生盛盘",
      text: "先关火，再倒入 25 g 熟无盐花生快速翻拌两下，立刻盛入干净熟食盘，保留花生的香脆口感。",
      successSignal: "酸甜微辣平衡、花生酥脆不回软。",
      visual: {
        illustration: "gongbao-chicken",
        caption: "家常宫保鸡丁成品：鸡丁油亮挂汁，最后拌入的熟花生保持香脆。",
        size: "compact",
      },
    },
  ],

  "scallion-oil-noodles": [
    {
      phase: "擦干切葱、精准量取酱汁",
      text: "小葱洗净后用厨房纸彻底擦干表面水分，切约 4 cm 长段，葱白与葱绿分开；用 5 mL 量勺量好 1 汤匙油、2 茶匙生抽，刮平 1/2 茶匙糖加 1 汤匙水拌匀。",
      successSignal: "葱段完全干爽（下油不炸溅），酱汁在开火前调匀。",
      visual: {
        illustration: "action-mix-sauce",
        caption: "用标准量勺提前备齐生抽与白糖，拌面咸甜更稳定。",
        size: "compact",
      },
    },
    {
      phase: "沸水煮面并沥干",
      text: "汤锅烧沸 1.2 L 水，下入干细面条按包装时间煮至咬开无白芯；关火后立即用长柄漏勺捞出彻底沥干水分，盛入大拌碗备用。",
      successSignal: "面条熟透有弹性，不滴明水。",
    },
    {
      phase: "中小火慢煎葱油至微金",
      text: "平底锅冷锅倒入 1 汤匙油，开中小火先下葱白慢慢煸软，再下葱绿继续小火慢熬；待葱段边缘转浅金、满屋葱香时立刻关火，切忌熬到焦黑发苦。",
      successSignal: "葱段柔软边缘浅金，葱香浓郁无焦苦味。",
      isKeyStep: true,
      keyFocus: "冷锅中小火慢熬 · 边缘浅金立刻关火",
      visual: {
        illustration: "scallion-oil-noodles",
        caption: "葱油拌面成品状态：葱段微焦喷香，面条均匀裹上油亮酱色。",
        size: "featured",
      },
    },
    {
      phase: "淋葱油、拌碗汁趁热吃",
      text: "先将熬好的葱段与适量葱油淋在面上抖散防粘，再倒入提前调好的酱汁充分拌匀即可享用。",
      successSignal: "每根面条均匀上色、碗底不积多余油汁。",
    },
  ],

  "scallion-egg": [
    {
      phase: "清空台面、打蛋切葱",
      text: "清空灶台周围杂物，放稳平底不粘锅并将锅柄转向内侧，把匹配的金属锅盖放在顺手位置。小葱洗净擦干切细，与 1 个鸡蛋在碗里拌匀（或打入整蛋后撒葱）。",
      successSignal: "锅盖就位、锅柄朝内，碗里无碎蛋壳，葱花干爽。",
    },
    {
      phase: "冷锅薄油中小火下蛋",
      text: "冷锅倒入 1 茶匙油，开中小火短时升温至油轻晃可铺开、无烟；将蛋碗贴近锅面轻轻倒入，避免高处溅油。",
      successSignal: "油膜流动不冒烟，蛋白边缘很快开始转白定型。",
      visual: {
        illustration: "action-thin-oil",
        caption: "冷锅加薄油中小火升温，油易流动即可下蛋，不必等冒烟。",
        size: "compact",
      },
    },
    {
      phase: "定型翻面并小火煎至全熟",
      text: "待蛋白边缘凝固、硅胶铲可轻松探入底部铲起时翻面，立即转小火续煎约 45 秒；确认蛋黄完全凝固不流动后，轻撒 1 小撮盐，先关火再盛盘。",
      successSignal: "煎蛋完整不碎，切开蛋黄与蛋白均完全凝固。",
      tip: "翻面后务必转小火，既能熟透中心又不会把底面煎焦。",
      timerSeconds: 45,
      isKeyStep: true,
      keyFocus: "底面定型再翻 · 小火煎至全熟",
      visual: {
        illustration: "action-egg-edge",
        caption: "用锅铲从已凝固的边缘下方轻轻探入，能整片托起再翻面。",
        size: "featured",
      },
    },
    {
      phase: "关火装盘",
      text: "确认灶头旋钮已完全归零，将煎蛋滑入干净餐盘趁热享用。",
      successSignal: "蛋面金黄带葱香，灶台干净安全。",
      visual: {
        illustration: "scallion-egg",
        caption: "葱花全熟煎蛋成品。",
        size: "compact",
      },
    },
  ],

  "tomato-tofu-soup": [
    {
      phase: "番茄与豆腐切匀备锅",
      text: "番茄洗净去蒂切小块，嫩豆腐切约 2 cm 方块，小葱切细花；选用 2 L 小汤锅，确保 600 mL 水不超过锅身一半高度，防沸腾溢出。",
      successSignal: "食材大小均匀，汤锅留有充足防溢空间。",
    },
    {
      phase: "番茄冷水下锅煮出红汤",
      text: "将 600 mL 饮用水与番茄块一同入锅大火煮沸，随即转小火慢煮 5 分钟，让番茄充分软化出酸甜红汤。",
      successSignal: "番茄边角软化、汤色自然泛红、香气清甜。",
      timerSeconds: 300,
      isKeyStep: true,
      keyFocus: "小火煮满 5 分钟 · 逼出番茄红汤",
      visual: {
        illustration: "tomato-tofu-soup",
        caption: "番茄豆腐汤成品状态：汤色红润清澈，豆腐嫩白完整。",
        size: "featured",
      },
    },
    {
      phase: "轻滑豆腐微沸透热",
      text: "用汤勺托着嫩豆腐轻轻滑入锅中，复沸后保持小火煮 3 分钟；用勺背轻推防碎，不要用力搅拌。",
      successSignal: "豆腐块保持方正完整，切开中心也温热。",
      timerSeconds: 180,
    },
    {
      phase: "调味关火、稳碗盛汤",
      text: "加入 1/4 茶匙细盐与葱花轻搅，关火后把汤碗稳稳放在台面上，用长柄汤勺分盛，切勿直接端整锅倾倒；若有剩汤及时用浅盒分装冷藏。",
      successSignal: "咸鲜爽口，盛汤平稳不洒烫。",
      visual: {
        illustration: "action-leftovers",
        caption: "有剩汤时分成小份装入浅保鲜盒，及时放冰箱冷藏。",
        size: "compact",
      },
    },
  ],

  "sesame-cabbage": [
    {
      phase: "卷心菜撕片与平勺量料",
      text: "卷心菜洗净撕成约一口大小的小片（较厚菜梗单独撕小些）。用标准 5 mL 茶匙量好 1 茶匙香油、1 茶匙熟白芝麻，并用直边刮平 1/4 茶匙细盐。",
      successSignal: "盐量平勺不堆尖，三样调味分开放齐。",
      visual: {
        illustration: "action-measure",
        caption: "用平口量勺刮平细盐，避免“一撮”凭感觉导致过咸。",
        size: "compact",
      },
    },
    {
      phase: "沸水快焯 60 秒保脆甜",
      text: "汤锅烧沸 1 L 水，用漏勺放入卷心菜片；水复沸后计时煮约 60 秒，挑一块厚梗试扎确认脆嫩即关火。",
      successSignal: "叶片碧绿柔软、厚梗脆嫩无生青味。",
      tip: "复沸后开始计时，厚梗较多时可酌情多煮 15 秒。",
      timerSeconds: 60,
      isKeyStep: true,
      keyFocus: "复沸焯 60 秒 · 爽脆不软烂",
    },
    {
      phase: "彻底沥干再拌香油芝麻",
      text: "用漏勺把卷心菜捞起，在滤勺里静置 20 秒并轻轻抖干水分，倒入干净拌碗；加细盐、香油拌匀至盐化开，最后撒上熟白芝麻装盘。",
      successSignal: "碗底无积水，菜叶微亮、芝麻香气清脆。",
      visual: {
        illustration: "sesame-cabbage",
        caption: "芝麻拌卷心菜成品：爽脆清甜，无多余水洼。",
        size: "featured",
      },
    },
  ],

  "poached-chicken": [
    {
      phase: "生熟分区与备姜葱",
      text: "先用干净蔬菜砧板切好姜片与葱段；在操作台远离生鸡包装的一侧摆好干净熟食盘与熟食夹，生鸡肉直接使用生食夹取用、不水洗防溅水污染。",
      successSignal: "生食夹与熟食盘、熟食夹完全分置两侧。",
      visual: {
        illustration: "action-prep-zones",
        caption: "下锅前做好生熟分区，熟鸡绝不碰回生肉工具或包装。",
        size: "compact",
      },
    },
    {
      phase: "姜葱水开后轻放鸡块",
      text: "汤锅加 700 mL 水、姜片、葱段与 1/4 茶匙盐大火煮沸，用生食夹贴近水面逐块放入鸡腿块；放下用过的生食夹并立即用肥皂洗手 20 秒。",
      successSignal: "水位明显低于锅沿，鸡块大致浸没水中。",
    },
    {
      phase: "稳定微沸煮 8 分钟并测中心温度",
      text: "锅内重新沸腾后立刻调小火维持稳定微沸，先煮 8 分钟；到点后捞出最大最厚的一块，用干净食品温度计从侧面测中心温度，达到 74°C 才算安全熟透，不足就回锅续煮复测。",
      successSignal: "最厚鸡块中心温度至少 74°C，肉质鲜嫩不柴。",
      timerSeconds: 480,
      isKeyStep: true,
      keyFocus: "小火微沸 · 测最厚处 ≥74°C",
      visual: {
        illustration: "action-thermometer",
        caption: "从最厚肉块侧面插入温度计测中心，不靠肉色猜熟度。",
        size: "featured",
      },
    },
    {
      phase: "熟食夹装盘并清洁台面",
      text: "关火，用干净熟食夹把鸡块夹入熟食盘，可淋一勺原汤保温提鲜；及时清洗生食夹与接触过生肉的台面。",
      successSignal: "鲜嫩多汁，全程生熟零交叉。",
      visual: {
        illustration: "poached-chicken",
        caption: "姜葱水煮鸡成品：鸡肉嫩滑清香。",
        size: "compact",
      },
    },
  ],

  "carrot-corn-soup": [
    {
      phase: "胡萝卜切 1 cm 均匀小丁",
      text: "胡萝卜洗净去皮，先切平底面再切成约 1 cm 大小均匀的丁；冷冻玉米粒提前备在手边，准备干净浅保鲜盒（如需预留剩汤）。",
      successSignal: "胡萝卜丁大小相近，熟度同步。",
    },
    {
      phase: "胡萝卜先煮沸再小火焖软",
      text: "汤锅加 650 mL 水和胡萝卜丁大火烧沸，随即转小火加盖微沸煮 10 分钟，直到用筷子能轻松戳透胡萝卜丁。",
      successSignal: "汤面柔和冒小泡，胡萝卜丁香甜软糯。",
      tip: "先煮较硬的胡萝卜，再放玉米，避免玉米过烂。",
      timerSeconds: 600,
      isKeyStep: true,
      keyFocus: "小火微沸 10 分钟 · 先煮软胡萝卜",
      visual: {
        illustration: "action-soup-bubbles",
        caption: "保持柔和微沸冒泡，水面留足空间不扑锅。",
        size: "featured",
      },
    },
    {
      phase: "下玉米煮透加盐关火",
      text: "倒入冷冻玉米粒，按包装要求煮透至玉米粒饱满透热，加 1/4 茶匙细盐搅匀后关火。",
      successSignal: "玉米粒清甜饱满，汤色金黄清澈。",
    },
    {
      phase: "分盛上桌与浅盒冷藏剩汤",
      text: "用长柄汤勺将热汤盛入汤碗；如有预留次日食用的汤，趁温热分成薄层装入干净浅盒，贴上日期尽快放入 4°C 以下冰箱。",
      successSignal: "不留整大锅在室温下久放，餐食与保存都安全。",
      visual: {
        illustration: "carrot-corn-soup",
        caption: "胡萝卜玉米汤成品：清甜暖胃、色泽明亮。",
        size: "compact",
      },
    },
  ],

  "cucumber-salad": [
    {
      phase: "洗净纵剖、稳固平面",
      text: "黄瓜在流动水下洗净（如需去皮可轻刨），在铺好防滑垫的砧板上把黄瓜从正中纵向剖开，让平整的切面朝下稳稳贴住砧板。",
      successSignal: "黄瓜放平不滚动，砧板稳固不移位。",
    },
    {
      phase: "猫爪手切 3 mm 均匀薄片",
      text: "扶黄瓜的手指指尖向内弯成“猫爪手”护住指甲，眼睛看刀刃，稳稳地横切成约 3 mm 厚的均匀半圆片。",
      successSignal: "随机挑出三片厚薄几乎一致。",
      isKeyStep: true,
      keyFocus: "指尖内弯护手 · 切出 3 mm 匀片",
      visual: {
        illustration: "action-slice",
        caption: "关键刀工姿势：切面贴板防滑，扶菜指尖向内弯保护手指。",
        size: "featured",
      },
    },
    {
      phase: "临上桌前拌汁保脆",
      text: "在干净拌碗中量好 2 茶匙米醋、1 茶匙生抽与 1/2 茶匙香油搅匀，倒入黄瓜片轻拌均匀，立刻装盘享用，避免久放腌出水变蔫。",
      successSignal: "黄瓜片薄裹酸香拌汁，咬下咔嚓爽脆。",
      visual: {
        illustration: "action-dress-cucumber",
        caption: "提前量好拌汁，吃之前再轻拌最脆爽。",
        size: "compact",
      },
    },
  ],

  "lemon-broccoli": [
    {
      phase: "西兰花分匀小朵、烧沸水",
      text: "西兰花用流动水仔细冲净花簇，沿枝干掰切分成约 3 cm 大小均匀的小朵（粗茎可削去老皮切片同煮）。汤锅烧沸 1 L 水。",
      successSignal: "每朵西兰花大小接近，锅内水已连续翻滚沸腾。",
    },
    {
      phase: "沸水焯烫 2 分钟检查花梗",
      text: "用长柄漏勺托着西兰花贴近水面滑入沸水，待水重新沸腾后计时 2 分钟；到点先捞起最大的一朵，用筷子轻扎粗梗，能扎入且保留微脆即关火。",
      successSignal: "花球呈现鲜亮翠绿，花梗脆嫩不软散。",
      timerSeconds: 120,
      isKeyStep: true,
      keyFocus: "水开下锅 · 复沸 2 分钟保翠绿",
      visual: {
        illustration: "action-lift-vegetables",
        caption: "用长柄漏勺分次下锅与捞起，避免直接倒整锅沸水烫伤。",
        size: "featured",
      },
    },
    {
      phase: "沥干拌柠檬橄榄油",
      text: "捞出西兰花在漏勺上充分沥干水分，盛入盘中，趁余温淋上 2 茶匙鲜榨柠檬汁、1 茶匙橄榄油并撒 1 小撮细盐轻拌即可。",
      successSignal: "盘底无积水，果香清爽、口感脆嫩。",
      visual: {
        illustration: "lemon-broccoli",
        caption: "柠檬汁焯西兰花成品：清香低脂的经典西式配菜。",
        size: "compact",
      },
    },
  ],

  "fried-egg": [
    {
      phase: "先磕碗中、冷锅中小火热薄油",
      text: "将鸡蛋先磕入小碗确认新鲜无碎壳。平底不粘锅冷锅倒入 1 茶匙食用油，开中小火加热至油轻晃可铺开、无烟。",
      successSignal: "蛋液完整留在碗内，锅底薄油清亮无烟。",
      visual: {
        illustration: "action-thin-oil",
        caption: "不粘锅冷锅加薄油中小火升温，避免高油温糊边。",
        size: "compact",
      },
    },
    {
      phase: "贴面入蛋、耐心等蛋白定型",
      text: "把小碗贴近锅面轻轻滑入鸡蛋，保持中小火静煎约 60 秒；看到大部分蛋白转白、边缘微翘且锅铲可顺畅探入底部时再准备翻面。",
      successSignal: "蛋白底面成形不粘锅，边缘微带浅金蕾丝。",
      timerSeconds: 60,
      isKeyStep: true,
      keyFocus: "中小火静煎 60 秒 · 底面定型再翻",
      visual: {
        illustration: "action-egg-edge",
        caption: "铲尖从边缘下方顺滑探入、能整片托起就是最佳翻面时机。",
        size: "featured",
      },
    },
    {
      phase: "翻面转小火煎至全熟装盘",
      text: "轻柔翻面后立即转小火续煎 40–60 秒，轻压中心确认蛋黄已完全凝固不流动；撒 1 小撮细盐，关火装盘。",
      successSignal: "两面匀净浅金，蛋白无透明液态、蛋黄完全凝固。",
      visual: {
        illustration: "fried-egg",
        caption: "两面全熟煎蛋成品。",
        size: "compact",
      },
    },
  ],

  "bok-choy": [
    {
      phase: "拆叶洗净、彻底沥干分梗叶",
      text: "小白菜逐片掰开冲净根部泥沙，在沥水篮中充分甩干或用厨房纸轻吸水分；将较厚实的菜梗斜切或切段，与嫩菜叶分别装在两只盘里。",
      successSignal: "叶片干爽不挂水滴，菜梗与菜叶分放明确。",
    },
    {
      phase: "热油先下菜梗快炒 35 秒",
      text: "炒锅加 2 茶匙油中火加热至油易流动，用锅铲贴近锅面先滑入菜梗翻炒约 35 秒，看到菜梗表面油亮、边缘微呈半透明。",
      successSignal: "下锅有清脆滋滋声，菜梗开始变软透亮。",
      timerSeconds: 35,
      isKeyStep: true,
      keyFocus: "先梗后叶 · 菜梗先炒 35 秒同步熟度",
      visual: {
        illustration: "action-add-stems",
        caption: "先滑入较厚的菜梗翻炒，给菜梗留出提前受热的时间。",
        size: "featured",
      },
    },
    {
      phase: "下菜叶快翻、分次加盐试味",
      text: "倒入嫩菜叶并先撒一半细盐（约 1/8 茶匙），保持中火快速翻匀约 30 秒至叶片均匀变软、翠绿油亮；夹一小口熟菜尝味，偏淡再补极少盐，立刻关火盛盘。",
      successSignal: "菜叶碧绿柔软、菜梗脆嫩，锅底几乎没有多余汤水。",
      visual: {
        illustration: "action-stir-greens",
        caption: "叶片翠绿变软即停手出锅，避免越炒越老出水。",
        size: "compact",
      },
    },
  ],

  "tomato-eggs": [
    {
      phase: "番茄切块、打蛋并备熟蛋碗",
      text: "番茄洗净去蒂切滚刀块；2 个鸡蛋打入生食碗充分搅散至蛋液均匀起小泡。另取一只干净盘/碗专门用来接熟蛋，1/4 茶匙细盐量好备齐。",
      successSignal: "番茄块、蛋液、盐与干净熟蛋碗全部各就各位。",
      visual: {
        illustration: "action-egg-prep",
        caption: "开火前备好鸡蛋与切块番茄，做到一步不慌。",
        size: "compact",
      },
    },
    {
      phase: "中小火炒凝嫩蛋先盛出",
      text: "平底不粘锅加半份油（约 1.5 茶匙）中小火烧热，倒入蛋液待底部刚凝就用硅胶铲轻推成大块，聚拢确认无流动生蛋液、中心达 71°C 后立刻盛入干净熟蛋碗。",
      successSignal: "蛋块蓬松嫩黄、无生蛋液，且绝不盛回原打蛋碗。",
      tip: "蛋块先盛出能避免后续与番茄久煮变老变碎。",
    },
    {
      phase: "中火把番茄炒软出浓汁",
      text: "锅中加余下油转中火，下番茄块持续翻炒并轻压，炒至番茄边角化软、锅底涌出红亮浓稠番茄汁。",
      successSignal: "锅铲一压就能轻松压软番茄块，红汁浓郁不稀水。",
      isKeyStep: true,
      keyFocus: "先炒出浓郁番茄汁 · 再回锅蛋块",
      visual: {
        illustration: "action-soften-tomato",
        caption: "番茄炒到锅铲可轻压出汁，回锅蛋块才能充分裹满酸甜红汁。",
        size: "featured",
      },
    },
    {
      phase: "回锅蛋块、加盐翻匀出锅",
      text: "将炒好的蛋块倒回番茄汁中，撒入 1/4 茶匙细盐快速翻拌 15 秒让蛋块吸汁裹红，关火装盘。",
      successSignal: "红黄分明、酸甜鲜嫩，蛋块裹着薄亮番茄汁。",
      visual: {
        illustration: "tomato-eggs",
        caption: "国民家常番茄炒蛋成品。",
        size: "compact",
      },
    },
  ],

  "seaweed-egg-soup": [
    {
      phase: "打匀蛋液、备紫菜与葱花",
      text: "干紫菜按包装说明确认免洗或快速冲净，小葱切细花；1 个鸡蛋在碗里彻底打散成均匀蛋液（无大块拉丝蛋白）。",
      successSignal: "蛋液均匀顺滑，汤锅准备 650 mL 饮用水。",
    },
    {
      phase: "沸水煮舒紫菜、调微沸",
      text: "水大火煮沸后放入紫菜煮约 1 分钟至紫菜舒展；随后务必把火调低到“水面微沸、不再剧烈翻滚”的状态。",
      successSignal: "紫菜完全舒展，汤面平稳冒细小气泡。",
    },
    {
      phase: "细线淋蛋液、静待凝成蛋花",
      text: "保持微沸，把蛋液绕着锅面缓慢淋成细细一条线；先别急着搅动，耐心静待 10–15 秒让蛋花自然凝固，再轻推确认锅温达 71°C 且无生蛋液。",
      successSignal: "蛋花凝成柔滑不透明的细带，汤色清澈不浑浊。",
      tip: "火太猛或立刻猛搅会把蛋花打成浑浊蛋渣。",
      timerSeconds: 35,
      isKeyStep: true,
      keyFocus: "微沸慢淋细线 · 静待凝固不浑汤",
      visual: {
        illustration: "action-egg-ribbons",
        caption: "蛋液细线淋入微沸汤中，静待凝固即可形成轻盈蛋花细带。",
        size: "featured",
      },
    },
    {
      phase: "调味关火加盖保温",
      text: "加 1/4 茶匙细盐与葱花轻搅，立刻关火盖好锅盖；如果这是一桌三菜里的第一道汤，关火盖盖即可开始炒下一道菜，上桌时再用长柄汤勺盛出。",
      successSignal: "清鲜暖胃，且灶头已安全关闭。",
      visual: {
        illustration: "seaweed-egg-soup",
        caption: "紫菜蛋花汤成品。",
        size: "compact",
      },
    },
  ],
};
