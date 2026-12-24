const test = require("node:test");
const assert = require("node:assert/strict");
const { loadFromRoot } = require("./ts-loader.cjs");

const { explainIngredientUnit, explainSeasoningAmount, splitStepWithUnitHints } = loadFromRoot("lib/units.ts");

test("explainIngredientUnit converts common liquids and solids accurately", () => {
  assert.equal(explainIngredientUnit("生抽", "2 茶匙"), "约 10 mL");
  assert.equal(explainIngredientUnit("香油", "1/2 茶匙"), "约 2.5 mL");
  assert.equal(explainIngredientUnit("细盐", "1/4 茶匙"), "约 1.5 g");
  assert.equal(explainIngredientUnit("糖", "1/2 茶匙"), "约 2 g");
  assert.equal(explainIngredientUnit("玉米淀粉", "1 茶匙"), "约 3 g");
  assert.equal(explainIngredientUnit("面粉", "1 汤匙"), "约 8 g");
  assert.equal(explainIngredientUnit("白味噌（或红白混合味噌）", "1 汤匙"), "约 18 g");
  assert.equal(explainIngredientUnit("味淋（或料酒）", "2 茶匙"), "约 10 mL");
  assert.equal(explainIngredientUnit("细盐", "1 小撮"), "约 0.2–0.5 g");
  assert.equal(explainIngredientUnit("土豆", "250 g"), null);
});

test("explainSeasoningAmount scales spoon measurements cleanly", () => {
  assert.equal(explainSeasoningAmount("细盐（起始）", 0.25, "茶匙"), "约 1.5 g");
  assert.equal(explainSeasoningAmount("饮用水", 2, "汤匙"), "约 30 mL");
  assert.equal(explainSeasoningAmount("饮用水", 120, "mL"), null);
});

test("splitStepWithUnitHints annotates inline spoons and skips explicit mL labels", () => {
  const segments = splitStepWithUnitHints("倒入 2 茶匙生抽与 1/4 茶匙细盐，再用 5 mL 茶匙核对。");
  const hints = segments.filter((s) => s.unitHint).map((s) => `${s.text}=${s.unitHint}`);
  assert.deepEqual(hints, ["2 茶匙=约 10 mL", "1/4 茶匙=约 1.5 g"]);
});
