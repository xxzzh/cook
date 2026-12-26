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
  decodeSharedScheduleShare,
  decodeWeeklyPlanShare,
  encodeCustomRecipeShare,
  encodeSharedScheduleShare,
  encodeWeeklyPlanShare,
} = loadFromRoot("lib/share-sync.ts");
const { formatBitsL, generateQrMatrix } = loadFromRoot("lib/qr-matrix.ts");
const {
  addOrMergeScheduleEntry,
  applyConflictResolution,
  computeSharedNutritionSummary,
  createDefaultMembers,
  createEmptySharedSchedule,
  evaluateEntryConflicts,
  generateSharedWeeklySchedule,
  mergeSharedSchedules,
  toggleEntryEater,
} = loadFromRoot("lib/shared-schedule-engine.ts");
const { buildMultiDishTimeline } = loadFromRoot("lib/multi-dish-orchestrator.ts");
const { getRecipeGuide } = loadFromRoot("data/recipe-guides.ts");
const {
  analyzeGuideStep,
  buildPreFireChecklist,
  kitchenGlossary,
  tokenizeRichStepText,
} = loadFromRoot("lib/beginner-guide.ts");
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

test("shopping scaling and per-serving 4-macro nutrition estimates produce valid values across all 61 recipes", () => {
  assert.equal(scaleAmount("200 g", 0.5), "100 g");
  assert.equal(scaleAmount("2 个", 1.5), "3 个");
  assert.equal(combineAmounts(["200 g", "100 g"], 2), "600 g");

  for (const r of recipes) {
    const nut = estimateRecipeNutrition(r.ingredients, r.servings);
    assert.ok(nut.perServingKcal >= 40 && nut.perServingKcal <= 1500, `Unexpected kcal for ${r.id}: ${nut.perServingKcal}`);
    assert.ok(nut.perServingProteinG >= 2 && nut.perServingProteinG <= 120, `Unexpected protein for ${r.id}: ${nut.perServingProteinG}`);
    assert.ok(nut.perServingCarbsG >= 2 && nut.perServingCarbsG <= 160, `Unexpected carbs for ${r.id}: ${nut.perServingCarbsG}`);
    assert.ok(nut.perServingFatG >= 1 && nut.perServingFatG <= 95, `Unexpected fat for ${r.id}: ${nut.perServingFatG}`);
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
  assert.ok(metrics.totalKcal > 1500);
  assert.ok(metrics.totalProteinG > 100);
  assert.ok(metrics.totalCarbsG > 30);
  assert.ok(metrics.totalFatG > 20);
  assert.ok(metrics.avgDailyKcal > 150);
  assert.ok(metrics.uniqueFreshCount > 0);
});

test("URL share encoding/decoding roundtrips v2 ultra-short and v1 weekly plans and Chinese custom recipes", () => {
  const plan = curatedWeekTemplates[0].plan;
  const recipeIdList = recipes.map((r) => r.id);

  // v2 ultra-short index token (keeps full 14-dish weekly URL ~82 bytes -> sparse V5 QR)
  const v2Token = encodeWeeklyPlanShare(plan, 3, recipeIdList);
  assert.ok(v2Token.startsWith("2.3."));
  assert.ok(v2Token.length < 70, `v2 token too long: ${v2Token.length}`);
  const decodedV2 = decodeWeeklyPlanShare(v2Token, recipeIdList);
  assert.ok(decodedV2);
  assert.equal(decodedV2.servings, 3);
  assert.deepEqual(decodedV2.plan, plan);

  // v1 backward-compatible token
  const v1Token = encodeWeeklyPlanShare(plan, 2);
  const decodedV1 = decodeWeeklyPlanShare(v1Token);
  assert.ok(decodedV1);
  assert.equal(decodedV1.servings, 2);
  assert.deepEqual(decodedV1.plan, plan);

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

test("ISO/IEC 18004 QR generator passes full independent decoding and Reed-Solomon zero-syndrome checks", () => {
  const VERSION_SPECS = [
    null,
    [26, 7, 1, 19, 0, 0],
    [44, 10, 1, 34, 0, 0],
    [70, 15, 1, 55, 0, 0],
    [100, 20, 1, 80, 0, 0],
    [134, 26, 1, 108, 0, 0],
    [172, 18, 2, 68, 0, 0],
    [196, 20, 2, 78, 0, 0],
    [242, 24, 2, 97, 0, 0],
    [292, 30, 2, 116, 0, 0],
    [346, 18, 2, 68, 2, 69],
    [404, 20, 4, 81, 0, 0],
    [466, 24, 2, 92, 2, 93],
  ];
  const ALIGN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58]];
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  const gfMul = (a, b) => (a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0);

  function decodeQrStrict(matrix) {
    const n = matrix.length;
    const version = (n - 17) / 4;
    const coordsA = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
    const coordsB = [[n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8], [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1]];
    let fmtA = 0;
    let fmtB = 0;
    for (let i = 0; i < 15; i++) {
      fmtA = (fmtA << 1) | (matrix[coordsA[i][0]][coordsA[i][1]] ? 1 : 0);
      fmtB = (fmtB << 1) | (matrix[coordsB[i][0]][coordsB[i][1]] ? 1 : 0);
    }
    assert.equal(fmtA, fmtB, "Format Copy A and Copy B must match identically");
    const unmasked = fmtA ^ 0b101010000010010;
    const eccBits = (unmasked >>> 13) & 3;
    const mask = (unmasked >>> 10) & 7;
    assert.equal(eccBits, 1, "ECC level must be L (01)");
    assert.equal(fmtA, formatBitsL(mask), "Format BCH bits must match ISO table");

    const isFn = Array.from({ length: n }, () => Array(n).fill(false));
    const mark = (r, c) => {
      if (r >= 0 && c >= 0 && r < n && c < n) isFn[r][c] = true;
    };
    for (const [tr, tc] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
      for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) mark(tr + dr, tc + dc);
    }
    for (let i = 0; i < n; i++) {
      mark(6, i);
      mark(i, 6);
    }
    for (const r of ALIGN[version]) {
      for (const c of ALIGN[version]) {
        if ((r <= 8 && c <= 8) || (r <= 8 && c >= n - 9) || (r >= n - 9 && c <= 8)) continue;
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) mark(r + dr, c + dc);
      }
    }
    for (let i = 0; i < 9; i++) {
      mark(8, i);
      mark(i, 8);
    }
    for (let i = 0; i < 8; i++) {
      mark(8, n - 1 - i);
      mark(n - 1 - i, 8);
    }
    if (version >= 7) {
      for (let i = 0; i < 18; i++) {
        const a = n - 11 + (i % 3);
        const b = Math.floor(i / 3);
        mark(a, b);
        mark(b, a);
      }
    }

    const maskFn = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
    ][mask];

    const bits = [];
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const up = ((right + 1) & 2) === 0;
      for (let vert = 0; vert < n; vert++) {
        const r = up ? n - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (isFn[r][c]) continue;
          const v = matrix[r][c] !== maskFn(r, c);
          bits.push(v ? 1 : 0);
        }
      }
    }
    const [totalCw, ecLen, g1n, g1d, g2n, g2d] = VERSION_SPECS[version];
    const cw = new Uint8Array(totalCw);
    for (let i = 0; i < totalCw; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      cw[i] = b;
    }

    // De-interleave blocks & verify every Reed-Solomon syndrome is 0
    const blocks = [];
    for (let i = 0; i < g1n; i++) blocks.push({ d: new Uint8Array(g1d), e: new Uint8Array(ecLen) });
    for (let i = 0; i < g2n; i++) blocks.push({ d: new Uint8Array(g2d), e: new Uint8Array(ecLen) });
    let pos = 0;
    for (let i = 0; i < Math.max(g1d, g2d); i++) {
      for (const blk of blocks) if (i < blk.d.length) blk.d[i] = cw[pos++];
    }
    for (let i = 0; i < ecLen; i++) {
      for (const blk of blocks) blk.e[i] = cw[pos++];
    }
    for (const blk of blocks) {
      const full = new Uint8Array(blk.d.length + ecLen);
      full.set(blk.d);
      full.set(blk.e, blk.d.length);
      for (let s = 0; s < ecLen; s++) {
        let syn = 0;
        for (let k = 0; k < full.length; k++) syn = gfMul(syn, GF_EXP[s]) ^ full[k];
        assert.equal(syn, 0, `Non-zero Reed-Solomon syndrome s=${s} at V${version}`);
      }
    }

    const dbits = [];
    for (const blk of blocks) {
      for (const b of blk.d) for (let j = 7; j >= 0; j--) dbits.push((b >>> j) & 1);
    }
    let bp = 0;
    const readBits = (k) => {
      let v = 0;
      for (let i = 0; i < k; i++) v = (v << 1) | dbits[bp++];
      return v;
    };
    assert.equal(readBits(4), 4, "Byte mode indicator must be 0100");
    const len = readBits(version <= 9 ? 8 : 16);
    const out = new Uint8Array(len);
    for (let i = 0; i < len; i++) out[i] = readBits(8);
    return { version, text: new TextDecoder().decode(out) };
  }

  const recipeIdList = recipes.map((r) => r.id);
  const shortUrl =
    "https://xxzzh.github.io/cook/planner/?share=" +
    encodeWeeklyPlanShare(curatedWeekTemplates[0].plan, 2, recipeIdList);
  assert.ok(shortUrl.length < 110, `Expected compact weekly share URL, got ${shortUrl.length}`);

  const longUrl = "https://xxzzh.github.io/cook/my-recipes/?recipe=" + "AbCdEfGhIj0123456789-_".repeat(9);

  for (const url of ["https://xxzzh.github.io/cook/", shortUrl, longUrl]) {
    const matrix = generateQrMatrix(url);
    assert.ok(matrix);
    const decoded = decodeQrStrict(matrix);
    assert.equal(decoded.text, url);
  }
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

test("beginner guide engine analyzes all 61 recipes with heat badges, atomic actions, glossary terms, and pre-fire checklists", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  assert.ok(kitchenGlossary.length >= 30);

  for (const r of recipes) {
    const steps = getRecipeGuide(r.id);
    const checklist = buildPreFireChecklist(steps, r.ingredients, r.tools);
    assert.ok(checklist.length >= 1, `Missing pre-fire checklist for ${r.id}`);

    // Verify lightweight thumb exists for every built-in recipe
    const thumbPath = path.join(process.cwd(), "public", "tutorials", "thumbs", `${r.id}.webp`);
    assert.ok(fs.existsSync(thumbPath), `Missing thumbnail for ${r.id}`);

    steps.forEach((step, idx) => {
      const analyzed = analyzeGuideStep(step, r.ingredients, idx, steps.length);
      assert.ok(analyzed.heat.label.length > 0);
      assert.ok(analyzed.actions.length >= 1);
      // Verify splitting never drops characters
      const rejoined = analyzed.actions.join("");
      assert.equal(rejoined.replace(/\s+/g, ""), step.text.replace(/\s+/g, ""));
    });
  }

  // Verify chronological multi-heat detection on 青椒炒肉丝 step 3 & glossary tokenization
  const gpp = recipesById.get("green-pepper-pork");
  const gppSteps = getRecipeGuide("green-pepper-pork");
  const step3 = analyzeGuideStep(gppSteps[2], gpp.ingredients, 2, gppSteps.length);
  assert.ok(step3.heat.label.includes("中小火 → 中大火 → 大火"), `Unexpected heat chain: ${step3.heat.label}`);

  const richTokens = tokenizeRichStepText("加 2 茶匙生抽，微沸后沿锅边淋水淀粉。");
  assert.ok(richTokens.some((t) => t.kind === "unit" && t.unitHint.includes("10 mL")));
  assert.ok(richTokens.some((t) => t.kind === "term" && t.entry.term === "微沸"));
  assert.ok(richTokens.some((t) => t.kind === "term" && t.entry.term === "沿锅边"));
  assert.ok(richTokens.some((t) => t.kind === "term" && t.entry.term === "水淀粉"));
});

test("multi-member shared schedule handles 1-6 members, auto-merges duplicate meal dishes, enforces per-eater avoidances, and performs 3-way conflict-free merge + v3 QR roundtrip", () => {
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
  const equip = {
    configured: true,
    cookware: ["wok-32", "nonstick-pan", "soup-pot"],
    tools: ["strainer", "measuring-spoons"],
    avoidances: [],
    servingsScale: 3,
  };

  // 1. Setup 3 members: A avoids seafood, B avoids peanuts, C avoids spicy
  const members = createDefaultMembers(3);
  members[0].avoidances = ["seafood"];
  members[1].avoidances = ["peanuts"];
  members[2].avoidances = ["spicy"];

  // 2. Auto-merge same meal + same dish across members & dynamic avoidance check
  let sched = createEmptySharedSchedule(3);
  sched.members = members;
  sched = addOrMergeScheduleEntry(sched, "mon", "lunch", "garlic-broccoli-shrimp", ["B"]);
  const shrimpEntry = sched.days.mon.lunch[0];
  assert.equal(shrimpEntry.servings, 1);
  // Shrimp for B only -> 0 conflicts even though A avoids seafood!
  assert.equal(
    evaluateEntryConflicts(shrimpEntry, candidateMap.get("garlic-broccoli-shrimp"), members, equip).compatible,
    true,
  );
  // Toggle A into shrimp -> triggers conflict for A specifically
  sched = toggleEntryEater(sched, "mon", "lunch", shrimpEntry.entryId, "A");
  const conflictCheck = evaluateEntryConflicts(
    sched.days.mon.lunch[0],
    candidateMap.get("garlic-broccoli-shrimp"),
    members,
    equip,
  );
  assert.equal(conflictCheck.compatible, false);
  assert.equal(conflictCheck.conflictingMembers.length, 1);
  assert.equal(conflictCheck.conflictingMembers[0].memberId, "A");

  // Same (mon, dinner, tomato-eggs) added by A then B then C -> auto-merges into 1 entry with 3 servings!
  sched = addOrMergeScheduleEntry(sched, "mon", "dinner", "tomato-eggs", ["A"]);
  sched = addOrMergeScheduleEntry(sched, "mon", "dinner", "tomato-eggs", ["B"]);
  sched = addOrMergeScheduleEntry(sched, "mon", "dinner", "tomato-eggs", ["C"]);
  assert.equal(sched.days.mon.dinner.length, 1);
  assert.deepEqual(sched.days.mon.dinner[0].eaters, ["A", "B", "C"]);
  assert.equal(sched.days.mon.dinner[0].servings, 3);

  // 3. Generate full 7-day 早/午/晚 schedule for 3 members -> strictly 0 avoidance/cookware conflicts!
  const generated = generateSharedWeeklySchedule(candidates, members, {
    pattern: "lunch-solo-dinner-shared",
    includeBreakfast: true,
    dinnerSharedDishes: 2,
    equipment: equip,
    onlyDoableWithEquipment: true,
    minimizeWaste: true,
    seed: 7,
  });
  const summary = computeSharedNutritionSummary(generated, nutritionMap, candidateMap, equip);
  assert.equal(summary.conflictCount, 0, "Generated 3-member schedule must have 0 conflicts");
  assert.equal(summary.byMember.length, 3);
  for (const mStat of summary.byMember) {
    assert.equal(mStat.activeDays, 7);
    assert.ok(mStat.totalKcal > 2500);
  }

  // 4. 3-Way Merge: independent solo edits auto-merge with 0 conflicts; divergent shared dinner flags 1 conflict
  let local = createEmptySharedSchedule(2);
  let incoming = createEmptySharedSchedule(2);
  local = addOrMergeScheduleEntry(local, "mon", "lunch", "cold-shredded-chicken", ["A"]);
  local = addOrMergeScheduleEntry(local, "mon", "dinner", "tomato-eggs", ["A", "B"]);
  incoming = addOrMergeScheduleEntry(incoming, "mon", "lunch", "garlic-broccoli-shrimp", ["B"]);
  incoming = addOrMergeScheduleEntry(incoming, "mon", "dinner", "cola-chicken-wings", ["A", "B"]);

  const mergedRes = mergeSharedSchedules(local, incoming);
  // Both solo lunches preserved cleanly without conflict!
  assert.equal(mergedRes.merged.days.mon.lunch.length, 2);
  // Shared dinner conflict cleanly detected
  assert.equal(mergedRes.conflicts.length, 1);
  assert.equal(mergedRes.conflicts[0].day, "mon");
  assert.equal(mergedRes.conflicts[0].slot, "dinner");
  // Resolve conflict with combine-both -> both dishes kept in shared dinner!
  const resolved = applyConflictResolution(mergedRes.merged, mergedRes.conflicts[0], "combine-both");
  assert.equal(resolved.days.mon.dinner.length, 2);

  // 5. Compact v3 share URL roundtrip + QR matrix generation
  const recipeIdList = recipes.map((r) => r.id);
  const v3Token = encodeSharedScheduleShare(resolved, recipeIdList);
  assert.ok(v3Token.startsWith("3."));
  const decodedV3 = decodeSharedScheduleShare(v3Token, recipeIdList);
  assert.ok(decodedV3);
  assert.equal(decodedV3.members.length, 2);
  assert.equal(decodedV3.days.mon.lunch.length, 2);
  assert.equal(decodedV3.days.mon.dinner.length, 2);
  assert.ok(generateQrMatrix(`https://xxzzh.github.io/cook/planner/?share=${v3Token}`));
});
