const test = require("node:test");
const assert = require("node:assert/strict");
const { loadFromRoot } = require("./ts-loader.cjs");

const { classifyAisle, combineAmounts, mergeShoppingItems } = loadFromRoot("lib/shopping-merge.ts");
const { rescueCases, rescueCategories } = loadFromRoot("data/rescue-guide.ts");
const { recipeCollections } = loadFromRoot("data/collections.ts");
const { recipesById } = loadFromRoot("data/index.ts");
const { getGlobalSearchItems } = loadFromRoot("lib/search-index.ts");

test("combineAmounts sums countable, gram, and spoon/volume quantities cleanly", () => {
  assert.equal(combineAmounts(["2 个", "3 个"]), "5 个");
  assert.equal(combineAmounts(["200 g", "150 g"]), "350 g");
  assert.equal(combineAmounts(["1 茶匙", "2 茶匙"]), "1 汤匙");
  assert.equal(combineAmounts(["500 mL", "1 L"]), "1.5 L");
  assert.equal(combineAmounts(["1/2 茶匙", "1/2 茶匙"]), "1 茶匙");
});

test("classifyAisle maps common ingredients to the expected supermarket aisles", () => {
  assert.equal(classifyAisle("鸡蛋"), "肉禽蛋奶与水产");
  assert.equal(classifyAisle("鸡胸肉"), "肉禽蛋奶与水产");
  assert.equal(classifyAisle("番茄"), "蔬菜菌菇");
  assert.equal(classifyAisle("嫩豆腐"), "豆制品与主食");
  assert.equal(classifyAisle("生抽"), "调味与干货");
});

test("mergeShoppingItems consolidates duplicate ingredients across recipes", () => {
  const merged = mergeShoppingItems([
    { id: "1", name: "鸡蛋", amount: "2 个", checked: false, sourceRecipeId: "tomato-eggs" },
    { id: "2", name: "鸡蛋", amount: "3 个", checked: false, sourceRecipeId: "tamagoyaki" },
    { id: "3", name: "番茄", amount: "2 个", checked: true, sourceRecipeId: "tomato-eggs" },
  ]);

  assert.equal(merged.length, 2);
  const egg = merged.find((item) => item.name === "鸡蛋");
  assert.ok(egg);
  assert.equal(egg.displayAmount, "5 个");
  assert.equal(egg.aisle, "肉禽蛋奶与水产");
  assert.deepEqual(egg.sourceRecipeIds, ["tomato-eggs", "tamagoyaki"]);
  assert.equal(egg.allChecked, false);

  const tomato = merged.find((item) => item.name === "番茄");
  assert.ok(tomato);
  assert.equal(tomato.allChecked, true);
});

test("rescueCases cover 12 valid troubleshooting scenarios with valid categories", () => {
  assert.equal(rescueCases.length, 12);
  const ids = new Set();
  for (const item of rescueCases) {
    assert.ok(!ids.has(item.id), `duplicate rescue id: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.category in rescueCategories);
    assert.ok(item.symptom.trim().length > 0);
    assert.ok(item.immediateFix.trim().length > 0);
    assert.ok(item.why.trim().length > 0);
    assert.ok(item.nextTime.trim().length > 0);
    assert.ok(item.relatedHref.startsWith("/"));
  }
});

test("recipeCollections only reference valid existing recipes without duplicates", () => {
  assert.equal(recipeCollections.length, 4);
  for (const col of recipeCollections) {
    assert.ok(col.recipeIds.length >= 6);
    const seen = new Set();
    for (const id of col.recipeIds) {
      assert.ok(recipesById.has(id), `Collection ${col.id} references unknown recipeId: ${id}`);
      assert.ok(!seen.has(id), `Collection ${col.id} contains duplicate recipeId: ${id}`);
      seen.add(id);
    }
  }
});

test("global search index includes rescue cases and scenario collections", () => {
  const items = getGlobalSearchItems();
  assert.ok(items.some((item) => item.kind === "rescue"));
  assert.ok(items.some((item) => item.kind === "collection"));
});
