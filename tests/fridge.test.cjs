const test = require("node:test");
const assert = require("node:assert/strict");
const { loadFromRoot } = require("./ts-loader.cjs");

const { evaluateFridgeMatch, isCoreIngredient } = loadFromRoot("lib/fridge.ts");
const { recipesById } = loadFromRoot("data/index.ts");

test("pantry staples are not counted as missing core ingredients", () => {
  assert.equal(isCoreIngredient("饮用水"), false);
  assert.equal(isCoreIngredient("食用油"), false);
  assert.equal(isCoreIngredient("生抽"), false);
  assert.equal(isCoreIngredient("鸡蛋"), true);
  assert.equal(isCoreIngredient("嫩豆腐"), true);
});

test("egg + tomato matches tomato-eggs with zero missing core ingredients", () => {
  const tomatoEggs = recipesById.get("tomato-eggs");
  const result = evaluateFridgeMatch(tomatoEggs.ingredients, ["egg", "tomato"]);
  assert.equal(result.missingCore.length, 0);
  assert.equal(result.ratio, 1);
});

test("egg + tomato matches tomato-tofu-soup with only silken tofu missing", () => {
  const soup = recipesById.get("tomato-tofu-soup");
  const result = evaluateFridgeMatch(soup.ingredients, ["egg", "tomato"]);
  assert.equal(result.matchedCore.length, 1);
  assert.deepEqual(
    result.missingCore.map((item) => item.name),
    ["嫩豆腐"],
  );
});
