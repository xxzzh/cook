const test = require("node:test");
const assert = require("node:assert/strict");
const { loadFromRoot } = require("./ts-loader.cjs");

const {
  classifyAisle,
  combineAmounts,
  formatShoppingChecklistText,
  mergeShoppingItems,
  scaleAmount,
} = loadFromRoot("lib/shopping-merge.ts");
const { rescueCases, rescueCategories } = loadFromRoot("data/rescue-guide.ts");
const { recipeCollections } = loadFromRoot("data/collections.ts");
const { recipes, recipesById } = loadFromRoot("data/index.ts");
const { getGlobalSearchItems } = loadFromRoot("lib/search-index.ts");
const { evaluateRecipeEquipment, getMatchedAvoidances } = loadFromRoot("lib/equipment.ts");
const { estimateRecipeNutrition } = loadFromRoot("lib/nutrition.ts");
const {
  decodeCustomRecipeShare,
  decodeWeeklyPlanShare,
  encodeCustomRecipeShare,
  encodeWeeklyPlanShare,
} = loadFromRoot("lib/share-sync.ts");
const { generateQrMatrix } = loadFromRoot("lib/qr-matrix.ts");
const { buildMultiDishTimeline } = loadFromRoot("lib/multi-dish-orchestrator.ts");
const { getRecipeGuide } = loadFromRoot("data/recipe-guides.ts");
const {
  analyzeWeeklyPlanMetrics,
  curatedWeekTemplates,
  generateSmartWeeklyPlan,
  isSpicyRecipe,
  rerollSingleDayPlan,
} = loadFromRoot("lib/meal-planner-engine.ts");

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

test("global search index includes rescue cases, collections, spoken synonyms, and dietary tags", () => {
  const items = getGlobalSearchItems();
  assert.ok(items.some((item) => item.kind === "rescue"));
  assert.ok(items.some((item) => item.kind === "collection"));

  const byQuery = (q) => items.filter((item) => item.keywords.includes(q));
  assert.ok(byQuery("西红柿").length >= 5, "西红柿 should match 番茄 recipes");
  assert.ok(byQuery("马铃薯").length >= 3, "马铃薯 should match 土豆 recipes");
  assert.ok(byQuery("包菜").length >= 2, "包菜 should match 卷心菜 recipes");
  assert.ok(byQuery("减脂").length >= 20, "减脂 should match fat-loss recipes");
});

test("formatShoppingChecklistText formats unchecked aisle-grouped text cleanly for sharing", () => {
  const merged = mergeShoppingItems([
    { id: "1", name: "番茄", amount: "2 个", checked: false, sourceRecipeId: "tomato-eggs" },
    { id: "2", name: "鸡蛋", amount: "3 个", checked: false, sourceRecipeId: "tomato-eggs" },
    { id: "3", name: "香菜", amount: "1 把", checked: true, sourceRecipeId: "tomato-eggs" },
  ]);
  const text = formatShoppingChecklistText(merged, 2);
  assert.ok(text.includes("2 人份"));
  assert.ok(text.includes("蔬菜菌菇"));
  assert.ok(text.includes("番茄：2 个"));
  assert.ok(!text.includes("香菜"));
});

test("all 6 curated weekly planner templates reference valid recipes", () => {
  assert.equal(curatedWeekTemplates.length, 6);
  for (const tpl of curatedWeekTemplates) {
    const days = Object.values(tpl.plan);
    assert.equal(days.length, 7);
    for (const dayDishes of days) {
      assert.ok(dayDishes.length >= 1);
      for (const id of dayDishes) {
        assert.ok(recipesById.has(id), `Template ${tpl.id} references unknown recipe ${id}`);
      }
    }
  }
});

test("smart weekly planner generates balanced non-empty 7-day menus across series and respects avoidSpicy", () => {
  const candidates = recipes.map((r) => ({
    id: r.id,
    title: r.title,
    categoryId: r.categoryId,
    timeMinutes: r.timeMinutes,
    difficulty: r.difficulty,
    ingredientNames: r.ingredients.map((i) => i.name),
  }));

  const fatLoss = generateSmartWeeklyPlan(candidates, {
    seriesId: "fat-loss",
    cuisineFilter: "all",
    dishesPerDay: 2,
    maxTimeMinutes: 0,
    avoidSpicy: true,
    includeCustom: false,
    seed: 3,
  });

  assert.ok(fatLoss.matchedPoolCount >= 20);
  const candidateMap = new Map(candidates.map((c) => [c.id, c]));
  for (const ids of Object.values(fatLoss.plan)) {
    assert.equal(ids.length, 2);
    for (const id of ids) {
      assert.equal(isSpicyRecipe(candidateMap.get(id)), false);
    }
  }

  const rerolled = rerollSingleDayPlan("wed", fatLoss.plan, candidates, {
    seriesId: "fat-loss",
    cuisineFilter: "all",
    dishesPerDay: 2,
    maxTimeMinutes: 0,
    avoidSpicy: true,
    includeCustom: false,
    seed: 9,
  });
  assert.equal(rerolled.length, 2);
});

test("equipment check filters steamed dishes when user lacks a steamer and stir-fries when user only has a soup pot", () => {
  const noSteamer = {
    configured: true,
    cookware: ["wok-32", "soup-pot"],
    tools: ["strainer"],
    servingsScale: 2,
  };
  const steamedFish = recipesById.get("steamed-fish");
  const tomatoEggs = recipesById.get("tomato-eggs");

  const fishCheck = evaluateRecipeEquipment(steamedFish, noSteamer);
  assert.equal(fishCheck.compatible, false);
  assert.ok(fishCheck.missingRequired.some((m) => m.includes("蒸锅")));

  const eggCheck = evaluateRecipeEquipment(tomatoEggs, noSteamer);
  assert.equal(eggCheck.compatible, true);
  assert.ok(eggCheck.tips.some((t) => t.includes("32 cm")));

  const soupPotOnly = {
    configured: true,
    cookware: ["soup-pot"],
    tools: ["strainer", "single-burner"],
    servingsScale: 1,
  };
  assert.equal(evaluateRecipeEquipment(tomatoEggs, soupPotOnly).compatible, false);
  assert.equal(evaluateRecipeEquipment(recipesById.get("blanched-choy-sum"), soupPotOnly).compatible, true);

  const candidates = recipes.map((r) => ({
    id: r.id,
    title: r.title,
    categoryId: r.categoryId,
    timeMinutes: r.timeMinutes,
    difficulty: r.difficulty,
    ingredientNames: r.ingredients.map((i) => i.name),
    tools: r.tools,
  }));

  const safePlan = generateSmartWeeklyPlan(candidates, {
    seriesId: "low-oil",
    cuisineFilter: "all",
    dishesPerDay: 2,
    maxTimeMinutes: 0,
    avoidSpicy: false,
    includeCustom: false,
    seed: 5,
    equipment: noSteamer,
    onlyDoableWithEquipment: true,
  });

  for (const ids of Object.values(safePlan.plan)) {
    for (const id of ids) {
      const r = recipesById.get(id);
      assert.equal(evaluateRecipeEquipment(r, noSteamer).compatible, true, `Incompatible recipe ${id} slipped into plan`);
    }
  }
});

test("shopping scaling and per-serving nutrition estimates produce valid values across all 61 recipes", () => {
  assert.equal(scaleAmount("200 g", 0.5), "100 g");
  assert.equal(scaleAmount("2 个", 1.5), "3 个");
  assert.equal(combineAmounts(["200 g", "100 g"], 2), "600 g");

  for (const r of recipes) {
    const nut = estimateRecipeNutrition(r.ingredients, r.servings);
    assert.ok(nut.perServingKcal >= 40 && nut.perServingKcal <= 1500, `Unexpected kcal for ${r.id}: ${nut.perServingKcal}`);
    assert.ok(nut.perServingProteinG >= 2 && nut.perServingProteinG <= 120, `Unexpected protein for ${r.id}: ${nut.perServingProteinG}`);
  }
});

test("dietary avoidances filter matching recipes and zero-waste planner reports valid reuse metrics", () => {
  const salmon = recipesById.get("garlic-herb-salmon");
  assert.ok(
    getMatchedAvoidances(
      { title: salmon.title, ingredientNames: salmon.ingredients.map((i) => i.name) },
      ["seafood"],
    ).length > 0,
  );

  const candidates = recipes.map((r) => ({
    id: r.id,
    title: r.title,
    categoryId: r.categoryId,
    timeMinutes: r.timeMinutes,
    difficulty: r.difficulty,
    ingredientNames: r.ingredients.map((i) => i.name),
    tools: r.tools,
  }));
  const candidateMap = new Map(candidates.map((c) => [c.id, c]));
  const nutritionMap = new Map(recipes.map((r) => [r.id, estimateRecipeNutrition(r.ingredients, r.servings)]));

  const result = generateSmartWeeklyPlan(candidates, {
    seriesId: "weight-control",
    cuisineFilter: "all",
    dishesPerDay: 2,
    maxTimeMinutes: 0,
    avoidSpicy: false,
    minimizeWaste: true,
    avoidances: ["seafood", "pork"],
    includeCustom: false,
    seed: 11,
  });

  for (const ids of Object.values(result.plan)) {
    for (const id of ids) {
      const c = candidateMap.get(id);
      assert.equal(getMatchedAvoidances(c, ["seafood", "pork"]).length, 0, `Avoided recipe ${id} leaked`);
    }
  }

  const metrics = analyzeWeeklyPlanMetrics(result.plan, candidateMap, nutritionMap);
  assert.equal(metrics.activeDays, 7);
  assert.equal(metrics.plannedDishCount, 14);
  assert.ok(metrics.avgDailyKcal > 150);
  assert.ok(metrics.uniqueFreshCount > 0);
});

test("URL share encoding/decoding roundtrips weekly plans and Chinese custom recipes cleanly", () => {
  const plan = curatedWeekTemplates[0].plan;
  const token = encodeWeeklyPlanShare(plan, 3);
  assert.ok(token.length > 20 && token.length < 400);
  const decoded = decodeWeeklyPlanShare(token);
  assert.ok(decoded);
  assert.equal(decoded.servings, 3);
  assert.deepEqual(decoded.plan, plan);

  const customDraft = {
    title: "妈妈牌红烧排骨",
    tag: "家常私房",
    timeMinutes: 40,
    servings: 3,
    notes: "最后大火收汁更亮",
    ingredients: [
      { name: "猪肋排", amount: "400 g" },
      { name: "生抽", amount: "2 汤匙" },
    ],
    steps: [
      { phase: "焯水", text: "冷水下锅焯水 3 分钟", successSignal: "血沫撇净", timerSeconds: 180 },
    ],
  };
  const recipeToken = encodeCustomRecipeShare(customDraft);
  const decodedRecipe = decodeCustomRecipeShare(recipeToken);
  assert.ok(decodedRecipe);
  assert.equal(decodedRecipe.title, customDraft.title);
  assert.equal(decodedRecipe.ingredients.length, 2);
  assert.equal(decodedRecipe.steps[0].timerSeconds, 180);
});

test("zero-dependency QR code generator produces valid square matrix with finder patterns", () => {
  const url = "https://xxzzh.github.io/cook/planner/?share=" + encodeWeeklyPlanShare(curatedWeekTemplates[0].plan, 2);
  const matrix = generateQrMatrix(url);
  assert.ok(matrix);
  const n = matrix.length;
  assert.ok(n >= 21 && (n - 21) % 4 === 0, `Invalid QR size: ${n}`);
  assert.ok(matrix.every((row) => row.length === n));
  // Verify top-left, top-right, bottom-left 7x7 finder outer corners & centers are dark
  assert.equal(matrix[0][0], true);
  assert.equal(matrix[3][3], true);
  assert.equal(matrix[0][n - 1], true);
  assert.equal(matrix[3][n - 4], true);
  assert.equal(matrix[n - 1][0], true);
  assert.equal(matrix[n - 4][3], true);
});

test("multi-dish orchestrator preserves all steps and schedules prep before fast-finish", () => {
  const dishIds = ["tomato-eggs", "blanched-choy-sum", "tomato-tofu-soup"];
  const inputs = dishIds.map((id) => {
    const r = recipesById.get(id);
    return {
      id: r.id,
      title: r.title,
      timeMinutes: r.timeMinutes,
      servings: r.servings,
      ingredients: r.ingredients,
      steps: getRecipeGuide(r.id),
    };
  });
  const totalOriginalSteps = inputs.reduce((sum, d) => sum + d.steps.length, 0);
  const timeline = buildMultiDishTimeline(inputs, { singleBurner: false });

  assert.equal(timeline.steps.length, totalOriginalSteps);
  assert.equal(timeline.steps[0].stage, "prep");
  assert.equal(timeline.steps[timeline.steps.length - 1].stage, "fast-finish");
  assert.ok(timeline.estimatedParallelMinutes < timeline.sequentialMinutes);
  assert.ok(timeline.savedMinutes > 0);
});
