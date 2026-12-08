const fs = require("node:fs");
const ts = require("typescript");

// Load the TypeScript course data without pulling a runtime into the site.
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  });
  module._compile(outputText, filename);
};

const { orderedSkills, recipes, recipesById, challenges } = require("../../data/index.ts");
const { cards, cardGroups } = require("../../data/cards.ts");
const { safetyTopics } = require("../../data/safety.ts");
const { actionIllustrations, recipeStepArt, skillDrillArt } = require("../../data/action-illustrations.ts");

const recipePhotos = [
  "scallion-egg", "tomato-tofu-soup", "sesame-cabbage", "poached-chicken", "carrot-corn-soup", "cucumber-salad", "lemon-broccoli", "fried-egg", "bok-choy",
  "stir-fried-zucchini", "garlic-cabbage", "mushroom-broccoli", "sweet-sour-tofu", "pepper-chicken", "pan-fried-tofu", "radish-meatball-soup", "steamed-fish", "tomato-eggs",
  "seaweed-egg-soup", "mushroom-greens", "soy-glazed-tofu",
];

const safetyPhotos = ["oil-fire", "heat-protection", "knife-care", "separate-food", "temperature", "storage"].map((id) => `safety-${id}`);

const catalogPhotos = {
  chinese: ["blanched-choy-sum", "hot-sour-shredded-potatoes", "scallion-braised-tofu", "mapo-tofu", "three-earth-vegetables", "steamed-egg-custard", "sweet-sour-lotus-root", "napa-vermicelli", "gongbao-chicken"],
  western: ["cheese-omelette", "butter-spinach", "lemon-pan-chicken", "tomato-pasta", "mushroom-milk-soup", "garden-salad", "herbed-skillet-potatoes", "tomato-cheese-toast", "pan-seared-cod"],
  pair: ["scallion-oil-noodles", "apple-oatmeal"],
  technique: ["pasta-pot", "omelette-fold", "root-prep", "mapo-simmer", "tomato-sauce", "potato-layer", "cod-temperature", "washed-salad", "oat-consistency"].map((id) => `action-${id}`),
};

const skillPhotos = {
  stove: "safety-heat-protection",
  separate: "safety-separate-food",
  cleanup: "safety-storage",
  knife: "safety-knife-care",
};

const cardPhotos = {
  oil: "safety-heat-protection",
  "wok-aroma": "pepper-chicken",
  color: "bok-choy",
  sound: "stir-fried-zucchini",
  savory: "soy-glazed-tofu",
  "sweet-sour": "sweet-sour-tofu",
  braise: "soy-glazed-tofu",
  simple: "bok-choy",
  garlic: "garlic-cabbage",
  vinegar: "lemon-broccoli",
  protein: "poached-chicken",
  "firm-tofu": "pan-fried-tofu",
};

const cardActions = {
  oil: "thin-oil", "wok-aroma": "chicken-layer", color: "stir-greens", sound: "add-stems",
  savory: "mix-sauce", "sweet-sour": "mix-sauce", braise: "mix-sauce", simple: "taste-salt",
  garlic: "aromatics", vinegar: "dress-cucumber", protein: "thermometer", "firm-tofu": "tofu-crust",
};

const safetyActions = {
  "heat-protection": ["drain", "add-stems", "thin-oil", "steamer-tools", "steamer-tools"],
  "knife-care": ["slice", "slice", "slice", "drain"],
  "separate-food": ["prep-zones", "leftovers", "prep-zones", "prep-zones"],
  temperature: ["thermometer", "thermometer", "thermometer", "egg-edge", "thermometer"],
  storage: ["leftovers", "leftovers", "leftovers", "prep-zones"],
};

const scene = (label, text, signal, action, dish) => ({
  label, text, signal,
  picture: action === "dish" ? { illustration: dish, alt: "练习菜品的成品示意。" }
    : action ? { illustration: `action-${action}`, alt: actionIllustrations[action] } : undefined,
});

function tutorial(id, category, title, illustration, scenes, dishes) {
  return { id, category, title, illustration, scenes, dishes };
}

const recipeTutorials = recipes.map((recipe) => tutorial(`recipe-${recipe.id}`, "练习菜谱", recipe.title, recipe.id, [
  scene("开火前备料", `${recipe.ingredients.map(({ name, amount }) => `${name} ${amount}`).join("，")}。`, `工具 · ${recipe.tools.join("、")}`, "prep-bowls"),
  ...recipe.steps.map(({ text, successSignal }, index) => scene(`第 ${index + 1} 步`, text, `成功信号 · ${successSignal}`, recipeStepArt[recipe.id]?.[index], recipe.id)),
  scene("熟度检查", recipe.donenessSignals.join(" ")),
]));

const skillTutorials = orderedSkills.map((skill) => tutorial(`skill-${skill.id}`, "技能关卡", skill.title, skillPhotos[skill.id] ?? skill.recipeIds[0], [
  scene("本关只练一个动作", skill.goal, skill.why),
  ...skill.drills.map((drill, index) => scene(`练习 ${index + 1}`, drill, undefined, skillDrillArt[skill.id]?.[index], skill.recipeIds[0])),
  scene("检查结果", skill.successCriteria.join(" ")),
  scene("安全提示", skill.safetyTips.join(" ")),
]));

const challengeTutorials = challenges.map((challenge) => tutorial(`challenge-${challenge.id}`, "阶段毕业挑战", challenge.title, `challenge-${challenge.id}`, [
  scene("一荤一素一汤", challenge.dishes.map(({ role, recipeId }) => `${role}是${recipesById.get(recipeId).title}`).join("，") + "。"),
  ...challenge.cookingOrder.map((task, index) => scene(`安排 ${index + 1}`, task, undefined, ["prep-bowls", "soup-bubbles", "meal-table"][index])),
  scene("盛盘后复盘", challenge.reviewQuestions.join(" ")),
], challenge.dishes.map(({ recipeId }) => recipeId)));

const cardTutorials = cards.map((card) => tutorial(`card-${card.id}`, cardGroups[card.type].title, card.title, cardPhotos[card.id], [
  scene("记住这个信号", card.content, undefined, cardActions[card.id]),
  scene("做菜时这样用", card.action, undefined, cardActions[card.id]),
]));

const safetyTutorials = safetyTopics.map((topic) => {
  const notes = topic.id === "oil-fire" ? [
    scene("先确认能否安全靠近", "火势蔓延、有浓烟或无法安全靠近时，立刻撤离。离开后拨打当地消防电话（台湾 119）。"),
    scene("火只在锅内且能安全靠近时", "火只在锅内、而且能安全靠近时，从侧面滑盖合适的金属锅盖，安全关掉热源，等锅完全冷却再揭盖。"),
    scene("避免扩大火势", "切勿泼水、端锅或用面粉灭火。"),
  ] : (topic.detail.match(/[^。]+(?:。|$)/g) ?? [topic.detail]).map((part, index) => scene(`安全要点 ${index + 1}`, part.trim(), undefined, safetyActions[topic.id]?.[index]));
  return tutorial(`safety-${topic.id}`, "厨房安全", topic.title, `safety-${topic.id}`, notes);
});

const lessons = [...recipeTutorials, ...skillTutorials, ...challengeTutorials, ...cardTutorials, ...safetyTutorials];
const actionPhotos = Object.keys(actionIllustrations).map((id) => `action-${id}`);
const allIllustrations = new Set([...recipes.map(({ id }) => id), ...safetyPhotos, ...actionPhotos, ...challengeTutorials.map(({ illustration }) => illustration)]);

for (const lesson of lessons) {
  if (!allIllustrations.has(lesson.illustration)) throw new Error(`缺少教程配图 ${lesson.id}`);
  for (const chapter of lesson.scenes) {
    if (chapter.picture && !allIllustrations.has(chapter.picture.illustration)) throw new Error(`分步配图有误 ${lesson.id}`);
  }
}

for (const recipe of recipes) {
  if (recipeStepArt[recipe.id]?.length !== recipe.steps.length) throw new Error(`菜谱步骤配图数应与步骤数相同 ${recipe.id}`);
}
for (const skill of orderedSkills) {
  if (skillDrillArt[skill.id]?.length !== skill.drills.length) throw new Error(`技能步骤配图数应与步骤数相同 ${skill.id}`);
}

const course = { recipePhotos, safetyPhotos, actionPhotos, catalogPhotos, lessons };
module.exports = course;
if (require.main === module) process.stdout.write(JSON.stringify(course));
