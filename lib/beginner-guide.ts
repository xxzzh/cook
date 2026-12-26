import type { GuideStep } from "@/data/recipe-guides";
import type { Ingredient } from "@/lib/types";
import { explainIngredientUnit, splitStepWithUnitHints } from "@/lib/units";

export type KitchenTermEntry = {
  term: string;
  plainMeaning: string;
  visualCue: string;
  rookieTrap: string;
};

export const kitchenGlossary: readonly KitchenTermEntry[] = [
  {
    term: "热锅凉油",
    plainMeaning: "先把空锅烧到温热，再倒冷油晃匀锅底，马上就能下食材。",
    visualCue: "手悬在锅面上方 10 cm 能感到明显暖意，倒油后油面立刻变稀易流动，但不冒白烟。",
    rookieTrap: "别把油烧到猛冒浓烟才下菜，否则极易糊锅且油烟呛人。",
  },
  {
    term: "撇去浮沫",
    plainMeaning: "用勺子把汤面漂起来的灰白色血沫或杂沫轻轻舀掉。",
    visualCue: "水刚烧开时，锅边和中心会聚起一层灰白色泡沫，用汤勺贴水面兜走即可。",
    rookieTrap: "不要等水沸很久才撇，浮沫煮散后会融回汤里让汤发浑发腥。",
  },
  {
    term: "沿锅边",
    plainMeaning: "把醋、料酒或碗汁沿着热锅内壁淋下去，而不是直接浇在菜堆正中间。",
    visualCue: "液体接触滚烫锅壁瞬间发出「滋啦」一声并冒出香气。",
    rookieTrap: "锅底积油很厚时动作要缓、贴近锅沿倒，避免热油受水飞溅。",
  },
  {
    term: "水淀粉",
    plainMeaning: "玉米淀粉（或土豆淀粉）加冷水搅成的牛奶状勾芡液体，用来让汤汁变稠挂在菜上。",
    visualCue: "刚搅匀时像稀牛奶一样丝滑，静置 1 分钟底就会沉淀出一层硬淀粉块。",
    rookieTrap: "倒进锅前务必再用勺子搅匀一次！而且要转小火分次淋，避免瞬间结成面疙瘩。",
  },
  {
    term: "滚刀块",
    plainMeaning: "切一刀就把食材往手心滚转约 90 度再切下一刀，切出大小接近的不规则块。",
    visualCue: "每块都有好几个斜切面，炖煮时更容易入味、不易碎。",
    rookieTrap: "土豆、胡萝卜这类圆滚滚的食材，先切掉一薄片放稳再滚切，防止打滑切手。",
  },
  {
    term: "去虾线",
    plainMeaning: "挑出虾背正中那条细细的黑色沙线（虾的消化道）。",
    visualCue: "在虾背第 2–3 节缝隙处用牙签轻轻一挑，就能把黑线整根拉出。",
    rookieTrap: "拉的时候动作轻慢，拉断了也没关系，从断口再挑一下即可，别用力扯烂虾肉。",
  },
  {
    term: "微沸",
    plainMeaning: "汤面保持极轻柔的小滚状态，绝不是大火剧烈翻浪。",
    visualCue: "锅边持续冒出一串串细密小气泡，水面微微颤动但不扑锅。",
    rookieTrap: "炖汤、焖鸡胸或煮嫩豆腐如果用大火猛滚，肉会变柴、豆腐会煮出蜂窝。",
  },
  {
    term: "复沸",
    plainMeaning: "冷食材倒进沸水后水温会短暂下降、暂停冒泡，等锅里的水「再次重新滚起来」就叫复沸。",
    visualCue: "从停止冒泡到锅面重新翻起连续大泡，此时再按秒表开始计时最准。",
    rookieTrap: "焯青菜别从下锅那一刻就硬算时间，以复沸后计时能防止菜梗夹生。",
  },
  {
    term: "上浆",
    plainMeaning: "给切好的肉丝/肉片先抓拌少许水、盐、生抽、淀粉和薄油，穿上一层锁水保护膜。",
    visualCue: "肉丝表面微微发亮湿润、碗底没有多余流动的水珠。",
    rookieTrap: "一定要最后再放那半茶匙薄油封住表面，否则油先裹住肉，水淀粉就挂不上了。",
  },
  {
    term: "滑散",
    plainMeaning: "肉丝或肉片下锅后立刻用锅铲或筷子快速划开，让它们根根分开不黏成一团。",
    visualCue: "进锅前 10 秒不停画圈划动，肉丝迅速变色散开。",
    rookieTrap: "千万别把上浆肉倒进锅就不管，3 秒不划开就会黏成一大块肉饼。",
  },
  {
    term: "断生",
    plainMeaning: "食材刚好从「生」变成「熟」、去掉生涩味，但还保留爽脆口感的临界点。",
    visualCue: "青椒/绿叶菜颜色变得格外翠亮、边缘微微发软，咬一口脆嫩无生青味。",
    rookieTrap: "新手怕不熟总多炒 2 分钟，蔬菜一旦炒过头就会发黄变塌、出很多水。",
  },
  {
    term: "煸香",
    plainMeaning: "用小火或中小火把葱姜蒜、洋葱或肉末里的香气和油脂慢慢炒出来。",
    visualCue: "闻到明显的葱蒜香或肉香，蒜末边缘刚刚泛出一点微黄就立刻下主料。",
    rookieTrap: "蒜末和干辣椒极怕大火，只要多煎 5 秒发黑就会整盘发苦。",
  },
  {
    term: "呛香",
    plainMeaning: "低温油里放干辣椒或花椒短时间（3–5 秒）激出香辣味，马上放主菜降温。",
    visualCue: "辣椒颜色还是暗红发亮、刚闻到辛香即刻下菜。",
    rookieTrap: "油温太高一下锅就变黑，一定要中小火未冒烟时放。",
  },
  {
    term: "挂汁",
    plainMeaning: "酱汁收浓后能均匀裹在每一块食材表面，夹起来不会滴滴答答全流光。",
    visualCue: "食材表面泛着一层油亮光泽，锅底只剩薄薄一层浓稠汤汁。",
    rookieTrap: "不要收到锅底完全干透发焦，留一两勺流动浓汁关火刚刚好。",
  },
  {
    term: "收汁",
    plainMeaning: "揭开锅盖调大一点火，让多余水分快速蒸发，把鲜味和酱汁浓缩变亮。",
    visualCue: "锅里的泡泡从稀薄大泡变成细密粘稠的亮泡，铲子划过能短暂看到锅底。",
    rookieTrap: "含糖或可乐的菜收汁最后 1 分钟绝对不能离开灶台，眨眼就会糊底发苦。",
  },
  {
    term: "回锅",
    plainMeaning: "把前面先盛出来的半熟或已熟食材（如鸡蛋、肉丝、煎豆腐）重新倒回锅里合炒入味。",
    visualCue: "先炒配菜断生，再把主角倒回锅里快翻 20–30 秒即可出锅。",
    rookieTrap: "回锅时间不要太长，目的只是裹味混匀，久炒会把原本嫩滑的蛋或肉炒老。",
  },
  {
    term: "焯水",
    plainMeaning: "把食材放进沸水里短时间烫一下再捞出，用来去腥、去草酸或预先断生。",
    visualCue: "蔬菜变翠绿、肉类表面变色出浮沫后立刻用漏勺捞出。",
    rookieTrap: "焯蔬菜时水量要宽（至少盖过菜），别盖锅盖，菜色才翠绿不发黄。",
  },
  {
    term: "焯烫",
    plainMeaning: "沸水快速烫几十秒到一两分钟即捞出，比普通煮时间短得多，专为保脆嫩。",
    visualCue: "叶片转鲜亮翠绿、粗梗用筷子能扎进但仍有脆感就马上捞。",
    rookieTrap: "捞出后抖干水分别闷在热水里，余热会继续把菜烫软。",
  },
  {
    term: "顺纹",
    plainMeaning: "刀口顺着肉丝天然纤维的走向切（常用于炒肉丝、撕鸡胸丝），炒完不易碎成末。",
    visualCue: "仔细看生肉表面能看到一道道平行细纹，刀跟着纹路方向切。",
    rookieTrap: "切肉丝顺纹更挺括；切大片牛肉或猪里脊片则建议逆纹切断纤维才咬得动。",
  },
  {
    term: "逆纹",
    plainMeaning: "刀口垂直于肉的纹理方向横着切，把长纤维切断，炒出来更嫩、不塞牙。",
    visualCue: "切面能看到细密的网状短纹，而不是一条条长筋。",
    rookieTrap: "牛肉如果顺纹切片，炒完会像橡皮筋一样咬不动。",
  },
  {
    term: "斜切",
    plainMeaning: "刀身与食材成约 45° 斜角下刀，增大表面积让食材更好熟、更易挂汁。",
    visualCue: "切出来呈细长的椭圆形薄片（如西芹片、大葱段、黄瓜片）。",
    rookieTrap: "切的时候扶食材的手指关节微微内扣呈「猫爪手」，刀背靠指节防切手。",
  },
  {
    term: "改刀",
    plainMeaning: "把大块食材进一步切成适合烹饪的片、丝、丁或小块。",
    visualCue: "同一种食材尽量切得厚薄/粗细一致，下锅才会同时熟。",
    rookieTrap: "大小悬殊会导致小的炒焦了、大的里面还是生的。",
  },
  {
    term: "抓匀",
    plainMeaning: "洗净手（或戴一次性手套）像揉搓一样把调料和食材充分抓拌进肌理里。",
    visualCue: "朝同一个方向反复抓捏 20–30 秒，手感从湿滑变得略微发黏就是吃进去了。",
    rookieTrap: "只用筷子随便戳两下很容易咸淡不均。",
  },
  {
    term: "沥干",
    plainMeaning: "用沥水篮或漏勺把食材里的明水控掉，尽量不带水进热油锅。",
    visualCue: "把篮子轻颠几下，底部不再连续滴水。",
    rookieTrap: "青菜或土豆丝带一大滩水直接倒进热油，不仅炸油烫手，还会把炒菜变成煮菜。",
  },
  {
    term: "吸干",
    plainMeaning: "用厨房纸巾平贴按压肉、鱼、豆腐表面，把残留水珠吸干净。",
    visualCue: "食材表面干爽哑光，没有反光的水膜。",
    rookieTrap: "煎豆腐、煎鸡翅、煎三文鱼前没吸干水，最容易粘锅碎皮+疯狂溅油。",
  },
  {
    term: "润锅",
    plainMeaning: "晃动锅身让少量油均匀铺满整个锅底和下沿锅壁，形成防粘油膜。",
    visualCue: "锅底反光均匀，不再有干涩发灰的裸露铁面。",
    rookieTrap: "铁锅尤其需要先热锅再润油，只把油聚在锅心一坨，旁边照样粘锅。",
  },
  {
    term: "底味",
    plainMeaning: "下锅前提前用少量盐/生抽/胡椒给肉或虾仁腌一下，让肉内部也有咸鲜味。",
    visualCue: "只需少量调料拌匀静置 5–10 分钟，不抢后续调味。",
    rookieTrap: "有底味后再炒菜，最后加盐时要克制，避免叠加过咸。",
  },
  {
    term: "锅气",
    plainMeaning: "高温快炒时锅壁瞬间激发出的焦香与热腾腾的鲜香，趁热盛盘最明显。",
    visualCue: "出锅时香气扑鼻、食材表面干爽不汪水。",
    rookieTrap: "一次往小锅里倒太多菜或炒完留在热锅里不动，锅气都会立刻散掉。",
  },
  {
    term: "划刀",
    plainMeaning: "用刀尖在鸡翅、鱼身等较厚部位表面浅划 2–3 道口子，帮助受热均匀和入味。",
    visualCue: "划到肉厚一半左右即可，不要把骨头或整块肉切断。",
    rookieTrap: "切太深会把鱼肉或鸡翅煎散。",
  },
  {
    term: "平片",
    plainMeaning: "把厚鸡胸肉平放在砧板上，一手轻按肉面，另一手把刀放平水平横剖成两片较薄的肉排。",
    visualCue: "原本厚 3 cm 的鸡胸变成两片约 1.5 cm 均匀薄排，煎煮时间立减一半且更嫩。",
    rookieTrap: "按压的手掌一定要平贴在刀背上方，不要放在刀刃前方。",
  },
  {
    term: "焖煮",
    plainMeaning: "加水或汤汁后盖上锅盖，用小火利用密闭蒸汽把食材慢慢煨软入味。",
    visualCue: "锅盖边缘有轻柔蒸汽冒出，锅内保持小火微沸。",
    rookieTrap: "焖煮中途别频繁掀盖放气，也别开大火把汤很快烧干。",
  },
  {
    term: "白灼",
    plainMeaning: "广式清爽做法：用沸水快速把青菜或海鲜烫熟沥干，只靠最后淋一勺鲜美生抽汁提味。",
    visualCue: "油量极少、几乎零油烟，突出食材原本的清甜脆嫩。",
    rookieTrap: "菜捞出一定要控干水分再淋汁，否则一盘水把生抽冲淡了。",
  },
  {
    term: "余热",
    plainMeaning: "关火后锅底和食材本身还残留很高温度，会继续加热 30 秒到 1 分钟。",
    visualCue: "滑蛋、青菜、三文鱼在「九分嫩」时关火出锅，上桌正好十分嫩。",
    rookieTrap: "新手常等到锅里全老了才关火，装盘一吃就发柴发黄。",
  },
];

const glossaryMap = new Map(kitchenGlossary.map((g) => [g.term, g]));
const glossaryPattern = new RegExp(
  `(${[...kitchenGlossary]
    .sort((a, b) => b.term.length - a.term.length)
    .map((g) => g.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})`,
  "g",
);

export type HeatBadge = {
  label: string;
  detail: string;
  tone: "prep" | "low" | "medium" | "high" | "off";
};

const heatTokenRegex = /(最小火|中小火|中大火|小火|中火|大火|微沸|关火)/g;

function describeSingleHeat(token: string): HeatBadge {
  switch (token) {
    case "最小火":
      return { label: "最小火", detail: "旋钮拧到最弱一圈小火苗", tone: "low" };
    case "小火":
    case "微沸":
      return { label: "小火", detail: "火苗贴锅底不外窜，防糊保嫩", tone: "low" };
    case "中小火":
      return { label: "中小火", detail: "火苗集中在锅底中心，新手最稳", tone: "low" };
    case "中火":
      return { label: "中火", detail: "火苗均匀覆盖锅底大半，日常主力火", tone: "medium" };
    case "中大火":
      return { label: "中大火", detail: "火力偏旺快炒锁水，需持续翻动", tone: "high" };
    case "大火":
      return { label: "大火", detail: "全开旺火烧沸或短时猛火锁香", tone: "high" };
    case "关火":
      return { label: "关火操作", detail: "先关灶再装盘/淋汁，防余热焖老", tone: "off" };
    default:
      return { label: "中火", detail: "保持稳定火力并留意锅内状态", tone: "medium" };
  }
}

export function detectStepHeat(step: GuideStep, index: number, total: number): HeatBadge {
  const full = `${step.phase} ${step.text}`;
  // Prefer chronological heat tokens from step.text; fall back to phase title only if text has none
  const textMatches = [...step.text.matchAll(heatTokenRegex)].map((m) => m[1]);
  const rawMatches =
    textMatches.length > 0 ? textMatches : [...step.phase.matchAll(heatTokenRegex)].map((m) => m[1]);

  const seq: string[] = [];
  for (const tok of rawMatches) {
    const normalized = tok === "微沸" ? "小火" : tok;
    if (seq[seq.length - 1] !== normalized) seq.push(normalized);
  }
  const activeSeq = seq.filter((t) => t !== "关火");

  if (activeSeq.length >= 2) {
    const chain = activeSeq.slice(0, 3).join(" → ");
    const hasHigh = activeSeq.some((t) => t === "大火" || t === "中大火");
    return {
      label: `调火：${chain}`,
      detail: "本步中途要换火，按下面逐条勾选不易漏！",
      tone: hasHigh ? "high" : "medium",
    };
  }
  if (activeSeq.length === 1) {
    return describeSingleHeat(activeSeq[0]);
  }
  if (/勾.*芡|水淀粉.*冒泡|冒泡变清亮/.test(full)) {
    return { label: "小火勾芡", detail: "转小火分次淋入水淀粉并轻推，避免结疙瘩", tone: "low" };
  }
  if (
    /关火后|先关火|归零/.test(full) ||
    (seq.includes("关火") && !/翻炒|烧开|焯|煮|煎/.test(step.text)) ||
    (index === total - 1 && /装盘|盛盘|淋汁|静置|上桌|即食|享用/.test(full) && !/翻炒|煎|煮|焖/.test(step.text))
  ) {
    return { label: "关火 / 装盘", detail: "离火收尾，趁热享用", tone: "off" };
  }
  if (/烧沸|烧开|沸水|焯水|焯烫|煮约/.test(full)) {
    return { label: "大火烧水", detail: "水完全滚开再下食材，受热均匀", tone: "high" };
  }
  if (/煎|炒|焖|炖|烤|蒸/.test(full)) {
    return { label: "中小火", detail: "稳火慢操作，观察变色与香气", tone: "medium" };
  }
  return { label: "不开火 · 备料", detail: "先在案板备齐再点火，绝不手忙脚乱", tone: "prep" };
}

export function splitIntoAtomicActions(text: string): string[] {
  const coarse = text
    .split(/(?<=[；;。])/)
    .map((s) => s.trim())
    .filter(Boolean);

  const fine: string[] = [];
  const transitionSplit =
    /(?<=，)(?=(?:再|然后|随后|接着|最后|待|等|转|改转|立刻|马上|立即|倒入|淋入|滑入|下入|放入|撒入|倒回|用漏勺|用干净|用锅铲|用硅胶铲|捞出|盛出|关火|揭盖|加盖|测最厚处|挑一根))/;

  for (const part of coarse) {
    if (part.length <= 42) {
      fine.push(part);
      continue;
    }
    const rawSubParts = part.split(transitionSplit).map((s) => s.trim()).filter(Boolean);
    const mergedSub: string[] = [];
    for (const sp of rawSubParts) {
      if (mergedSub.length > 0 && (mergedSub[mergedSub.length - 1].length < 14 || sp.length < 12)) {
        mergedSub[mergedSub.length - 1] = `${mergedSub[mergedSub.length - 1]}${sp}`;
      } else {
        mergedSub.push(sp);
      }
    }
    fine.push(...mergedSub);
  }

  return fine.length > 0 ? fine : [text];
}

export type StepIngredientChip = {
  name: string;
  amount: string;
  unitHint: string | null;
};

function buildIngredientAliases(name: string): string[] {
  const clean = name.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
  const aliases = new Set<string>([clean]);
  const map: [RegExp, string[]][] = [
    [/食用油|橄榄油/, ["食用油", "橄榄油", "薄油", "热油", "油"]],
    [/香油/, ["香油"]],
    [/饮用水/, ["饮用水", "冷水", "沸水", "开水", "清水", "凉白开", "水"]],
    [/细盐|海盐/, ["细盐", "海盐", "盐"]],
    [/玉米淀粉|淀粉/, ["玉米淀粉", "水淀粉", "淀粉"]],
    [/猪里脊/, ["猪里脊", "里脊", "肉丝", "肉片"]],
    [/猪绞肉/, ["猪绞肉", "肉末", "肉馅"]],
    [/鸡胸肉/, ["鸡胸肉", "鸡胸", "鸡丝", "鸡丁"]],
    [/鸡腿肉|鸡翅/, ["鸡腿肉", "鸡腿", "鸡翅"]],
    [/鲜虾仁|虾仁/, ["鲜虾仁", "虾仁"]],
    [/板豆腐|嫩豆腐|内酯豆腐/, ["板豆腐", "嫩豆腐", "内酯豆腐", "豆腐"]],
    [/青甜椒|青椒/, ["青甜椒", "青椒"]],
    [/大蒜|蒜/, ["大蒜", "蒜末", "蒜片", "蒜"]],
    [/生姜|姜/, ["生姜", "姜片", "姜末", "姜丝", "姜"]],
    [/大葱|小葱/, ["大葱", "小葱", "葱花", "葱白", "葱绿", "葱段", "葱"]],
    [/鸡蛋/, ["鸡蛋", "蛋液", "蛋"]],
    [/番茄/, ["番茄", "西红柿"]],
    [/黑木耳/, ["黑木耳", "木耳"]],
    [/干辣椒/, ["干辣椒", "辣椒段"]],
    [/白芝麻|熟白芝麻/, ["白芝麻", "芝麻"]],
    [/黑胡椒/, ["黑胡椒"]],
    [/白胡椒/, ["白胡椒"]],
  ];

  for (const [pattern, extras] of map) {
    if (pattern.test(clean)) {
      for (const ex of extras) aliases.add(ex);
    }
  }
  return [...aliases];
}

export function extractStepIngredients(
  step: GuideStep,
  ingredients: readonly Ingredient[],
): StepIngredientChip[] {
  const haystack = `${step.phase} ${step.text}`;
  const matched: StepIngredientChip[] = [];

  for (const ing of ingredients) {
    const aliases = buildIngredientAliases(ing.name);
    const hit = aliases.some((alias) => {
      if (alias.length === 1) {
        // Avoid false positives for single-char words like 水/油/蛋/盐/葱/蒜/姜
        if (alias === "油") return /(?:^|[0-9\s热薄冷补淋抹加倒勺匙])油/.test(haystack) && !/酱油|香油|蚝油|黄油|油醋|油烟|无油|逼出油/.test(haystack.replace(/薄油|热油|食用油|橄榄油|冷油/g, ""));
        if (alias === "水") return /(?:^|[0-9\s冷热清沸开加倒量入])水/.test(haystack) && !/沥水|控水|水分|水珠|血水|出水|脱水|水淀粉/.test(haystack.replace(/沸水|冷水|清水|开水|饮用水|凉白开|加\s*\d+/g, ""));
        if (alias === "盐") return /(?:撒|加|拌|调|少许|茶匙|克|g)\s*(?:细|海)?盐|盐\s*(?:翻|抓|拌)/.test(haystack);
        return haystack.includes(alias);
      }
      return haystack.includes(alias);
    });

    if (hit) {
      matched.push({
        name: ing.name,
        amount: ing.amount,
        unitHint: explainIngredientUnit(ing.name, ing.amount),
      });
    }
  }
  return matched;
}

export type RichStepSegment =
  | { kind: "text"; text: string }
  | { kind: "unit"; text: string; unitHint: string }
  | { kind: "term"; text: string; entry: KitchenTermEntry };

export function tokenizeRichStepText(text: string): RichStepSegment[] {
  const unitSegments = splitStepWithUnitHints(text);
  const out: RichStepSegment[] = [];

  for (const seg of unitSegments) {
    if (seg.unitHint) {
      out.push({ kind: "unit", text: seg.text, unitHint: seg.unitHint });
      continue;
    }
    const parts = seg.text.split(glossaryPattern);
    for (const part of parts) {
      if (!part) continue;
      const entry = glossaryMap.get(part);
      if (entry) {
        out.push({ kind: "term", text: part, entry });
      } else {
        out.push({ kind: "text", text: part });
      }
    }
  }

  return out;
}

export type AnalyzedGuideStep = {
  heat: HeatBadge;
  actions: string[];
  stepIngredients: StepIngredientChip[];
  termsInStep: KitchenTermEntry[];
};

export function analyzeGuideStep(
  step: GuideStep,
  ingredients: readonly Ingredient[],
  index: number,
  total: number,
): AnalyzedGuideStep {
  const heat = detectStepHeat(step, index, total);
  const actions = splitIntoAtomicActions(step.text);
  const stepIngredients = extractStepIngredients(step, ingredients);

  const seenTerms = new Set<string>();
  const termsInStep: KitchenTermEntry[] = [];
  for (const seg of tokenizeRichStepText(`${step.phase} ${step.text}`)) {
    if (seg.kind === "term" && !seenTerms.has(seg.entry.term)) {
      seenTerms.add(seg.entry.term);
      termsInStep.push(seg.entry);
    }
  }

  return { heat, actions, stepIngredients, termsInStep };
}

export type PreFireCheckItem = {
  id: string;
  label: string;
  category: "prep" | "safety";
};

export function buildPreFireChecklist(
  steps: readonly GuideStep[],
  ingredients: readonly Ingredient[],
  tools?: readonly string[],
): PreFireCheckItem[] {
  const items: PreFireCheckItem[] = [];
  let idx = 0;

  // Pull atomic prep tasks from initial non-fire steps
  for (let s = 0; s < Math.min(2, steps.length); s++) {
    const heat = detectStepHeat(steps[s], s, steps.length);
    if (heat.tone !== "prep") break;
    for (const act of splitIntoAtomicActions(steps[s].text)) {
      items.push({
        id: `prep-${idx++}`,
        label: act.replace(/[。；;，,]+$/, ""),
        category: "prep",
      });
    }
  }

  // Fallback if Step 1 already boils water / heats pan
  if (items.length === 0 && ingredients.length > 0) {
    const mainList = ingredients
      .slice(0, 4)
      .map((i) => `${i.name}（${i.amount}）`)
      .join("、");
    items.push({
      id: "prep-fallback",
      label: `把主要食材提前量好摆在手边：${mainList}`,
      category: "prep",
    });
  }

  // Smart rookie safety/anti-fail reminders based on recipe ingredients & steps
  const allText = steps.map((s) => s.text).join(" ");
  const hasStarch = /水淀粉|调开.*淀粉|勾.*芡/.test(allText);
  const hasFryWet =
    /煎/.test(allText) && ingredients.some((i) => /豆腐|鸡翅|鸡胸|三文鱼|鱼|虾|青花鱼/.test(i.name));
  const hasRawMeat = ingredients.some((i) => /鸡|猪|牛|鱼|虾|肉/.test(i.name));

  if (hasStarch) {
    items.push({
      id: "safe-starch",
      label: "水淀粉提前调好放灶边，下锅前务必再搅 2 圈防止沉底结块",
      category: "safety",
    });
  }
  if (hasFryWet) {
    items.push({
      id: "safe-dry",
      label: "下锅煎之前用厨房纸吸干食材表面水珠，热油才不溅手、不粘锅",
      category: "safety",
    });
  }
  if (hasRawMeat) {
    items.push({
      id: "safe-plate",
      label: "提前在灶台旁放一只干净的「熟食出菜盘」，绝不用装过生肉的盘子装熟菜",
      category: "safety",
    });
  } else if (tools && tools.length > 0) {
    items.push({
      id: "safe-tools",
      label: `确认手边备齐工具：${tools.slice(0, 4).join("、")}`,
      category: "safety",
    });
  }

  return items;
}
