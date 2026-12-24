const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  });
  module._compile(outputText, filename);
};

const root = path.resolve(__dirname, "../..");
const illustrationsDir = path.join(root, "public", "tutorials", "illustrations");

const { recipes, orderedSkills } = require(path.join(root, "data/index.ts"));
const { getRecipeGuide } = require(path.join(root, "data/recipe-guides.ts"));
const { skillVerifiedVisuals } = require(path.join(root, "data/skill-visuals.ts"));
const { cards } = require(path.join(root, "data/cards.ts"));
const { safetyTopics } = require(path.join(root, "data/safety.ts"));
const {
  getRecipeIllustration,
  getSkillIllustration,
  getCardIllustration,
  getSafetyIllustration,
} = require(path.join(root, "data/tutorials.ts"));

const referenced = new Set();

function verifyWebp(filePath, label) {
  assert.ok(fs.existsSync(filePath), `缺少配图文件：${label} (${filePath})`);
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.toString("ascii", 8, 12), "WEBP", `配图文件不是有效 WEBP：${label}`);
}

verifyWebp(path.join(root, "public", "stir-fry.webp"), "首页主图 stir-fry.webp");
referenced.add("wok-oil-photo");
referenced.add("wok-oil-guide");

for (const recipe of recipes) {
  referenced.add(getRecipeIllustration(recipe.id));
  const steps = getRecipeGuide(recipe.id);
  assert.ok(steps.length >= 3, `菜谱 ${recipe.id} 步骤不完整`);
  for (const step of steps) {
    if (step.visual) {
      referenced.add(step.visual.illustration);
    }
  }
}

for (const skill of orderedSkills) {
  referenced.add(getSkillIllustration(skill.id, skill.recipeIds[0]));
  const visuals = skillVerifiedVisuals[skill.id] ?? {};
  for (const item of Object.values(visuals)) {
    referenced.add(item.illustration);
  }
}

for (const card of cards) {
  referenced.add(getCardIllustration(card.id));
}

for (const topic of safetyTopics) {
  referenced.add(getSafetyIllustration(topic.id));
}

for (const name of referenced) {
  verifyWebp(path.join(illustrationsDir, `${name}.webp`), name);
}

console.log(
  `已核对 ${recipes.length} 道菜谱分步指南、${orderedSkills.length} 个技能关卡、${cards.length} 张速查卡、${safetyTopics.length} 项安全指南与 ${referenced.size} 张高清 WebP 配图（全部校验通过）。`,
);
