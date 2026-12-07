import type { Challenge } from "@/lib/types";

export const challenges = [
  {
    id: "first-safe-meal", stageId: "survival", title: "安全地端出第一餐",
    summary: "练习灶台检查、熟食用具分开和及时收台，完成一荤一素一汤。",
    dishes: [{ role: "荤菜", recipeId: "poached-chicken" }, { role: "素菜", recipeId: "sesame-cabbage" }, { role: "汤", recipeId: "tomato-tofu-soup" }],
    cookingOrder: ["先洗切蔬菜、量调料，摆好独立的生食夹和熟食盘。", "先煮番茄豆腐汤，关火盖好；再煮鸡肉并测温，清理生鸡接触过的台面。", "最后焯卷心菜并量调味，关火确认后安排剩菜冷藏。"],
    rubric: [
      { criterion: "开火前检查", points: 2, evidence: "锅稳、锅柄向内、锅盖在手边。" },
      { criterion: "分开生熟食", points: 2, evidence: "鸡肉的生熟夹具和盘子分用，熟食无交叉污染。" },
      { criterion: "确认安全熟度", points: 2, evidence: "鸡肉最厚处中心达 74°C。" },
      { criterion: "保存剩菜", points: 2, evidence: "使用干净浅盒及时冷藏，记下日期。" },
    ],
    reviewQuestions: ["哪一刻最容易忘记换夹具？", "如果下次只改变一个摆放位置，你会移哪个东西？", "今天哪道菜检查熟度最容易？"],
  },
  {
    id: "basic-actions-meal", stageId: "basics", title: "用基本动作做一餐",
    summary: "用全熟煎蛋做荤菜，搭配脆拌黄瓜和胡萝卜玉米汤，检查刀工和出锅信号。",
    dishes: [{ role: "荤菜", recipeId: "fried-egg" }, { role: "素菜", recipeId: "cucumber-salad" }, { role: "汤", recipeId: "carrot-corn-soup" }],
    cookingOrder: ["固定砧板，先切胡萝卜，再切厚薄相近的黄瓜片，黄瓜暂放干净盘。", "单炉先煮汤再煎蛋。汤煮好关火，确认蛋白与蛋黄都全熟。", "最后拌黄瓜并盛汤。"],
    rubric: [
      { criterion: "刀工均匀", points: 2, evidence: "黄瓜片厚薄接近，胡萝卜丁大小接近。" },
      { criterion: "煎蛋定型", points: 2, evidence: "蛋边定型再翻，蛋白与蛋黄均完全凝固。" },
      { criterion: "汤料熟透", points: 2, evidence: "胡萝卜软透，玉米达到包装规定的熟度。" },
      { criterion: "临上桌再拌", points: 2, evidence: "黄瓜薄裹调味，装盘时仍清脆。" },
    ],
    reviewQuestions: ["黄瓜切到最后一段时，厚薄还一致吗？", "翻面那一刻，你观察到什么现象？", "下一次你会在什么时候检查胡萝卜？"],
  },
  {
    id: "seasoned-meal", stageId: "seasoning", title: "控住火候，调好咸淡",
    summary: "用清淡的水煮鸡和玉米汤作搭配，把观察重点放在西葫芦下锅时的声音和油的状态。",
    dishes: [{ role: "荤菜", recipeId: "poached-chicken" }, { role: "素菜", recipeId: "stir-fried-zucchini" }, { role: "汤", recipeId: "carrot-corn-soup" }],
    cookingOrder: ["量好每道菜的盐，切好蔬菜并擦干西葫芦。", "先煮汤再煮鸡。鸡肉测温达标后关火盛出，并换熟食工具。", "最后炒西葫芦，先加部分盐，用干净勺取熟菜尝过再补。"],
    rubric: [
      { criterion: "预热适度", points: 2, evidence: "油能铺开、无烟，菜下锅有轻微滋滋声。" },
      { criterion: "熟度准确", points: 2, evidence: "鸡肉中心达 74°C，西葫芦边缘略透明。" },
      { criterion: "分次试味", points: 2, evidence: "熟菜先尝再补，记录第二次是否加盐。" },
      { criterion: "留有余地", points: 2, evidence: "至少一道菜知道用了多少盐，以及下次要增减多少。" },
    ],
    reviewQuestions: ["下菜前油有什么变化？", "哪道菜需要第二次加盐？你补了多少？", "下次想尝试改变哪一个火候或调味动作？"],
  },
  {
    id: "three-methods-meal", stageId: "methods", title: "蒸、煎、煮各做一道",
    summary: "用三个不同的观察信号，分别判断蒸鱼、煎豆腐和肉丸汤。",
    dishes: [{ role: "荤菜", recipeId: "steamed-fish" }, { role: "素菜", recipeId: "pan-fried-tofu" }, { role: "汤", recipeId: "radish-meatball-soup" }],
    cookingOrder: ["先备好豆腐和萝卜，生鱼、生肉分用容器。保温与熟度判断提前安排。", "先煮肉丸汤至达温，再蒸鱼并确认最厚处温度。", "关掉蒸锅热源，最后煎豆腐，豆腐结壳时再翻面。"],
    rubric: [
      { criterion: "蒸鱼计时起点", points: 2, evidence: "盖盖且蒸汽恢复后开始计时，鱼片中心达 63°C。" },
      { criterion: "煎豆腐定型", points: 2, evidence: "推得动再翻，两面浅金，大部分豆腐完整。" },
      { criterion: "汤保持微沸", points: 2, evidence: "持续冒小泡，最厚肉丸中心达 71°C。" },
      { criterion: "安全操作", points: 2, evidence: "蒸盘稳固，用隔热手套和夹具，生熟用具分开。" },
    ],
    reviewQuestions: ["锅盖掀开时，蒸汽往哪里散？", "锅铲第一次推豆腐，底面有什么表现？", "换锅时哪里花的时间最长？"],
  },
  {
    id: "independent-meal", stageId: "meal", title: "独立完成一荤一素一汤",
    summary: "自己安排备料、换锅和上桌时间。完成后写一条能在下一餐验证的复盘。",
    dishes: [{ role: "荤菜", recipeId: "pepper-chicken" }, { role: "素菜", recipeId: "mushroom-greens" }, { role: "汤", recipeId: "seaweed-egg-soup" }],
    cookingOrder: ["写出计划时序，先洗切蔬菜，再处理鸡肉，生肉和熟食用具分区。", "先煮汤关火加盖，再把鸡分批炒熟并测温。每道菜记录完成时间。", "最后炒香菇青菜，关火、盛盘、记录；下次复做时只调整一个动作。"],
    rubric: [
      { criterion: "按顺序上桌", points: 2, evidence: "汤、荤菜、快炒素菜按计划完成。" },
      { criterion: "熟度到位", points: 2, evidence: "各批鸡肉达 74°C、蛋花全熟，青菜仍脆嫩。" },
      { criterion: "备料与收台", points: 2, evidence: "量好食材和调料才开火，生熟分开、及时收台。" },
      { criterion: "写出可验证的改变", points: 2, evidence: "记录一个可观察的事实和一个下次可比较的动作。" },
    ],
    reviewQuestions: ["哪道菜等待最久，等待对口感有什么影响？", "你用什么证据确认三道菜都达到目标？", "下餐只改哪一个动作？你会记录什么来判断成效？"],
  },
] satisfies Challenge[];
