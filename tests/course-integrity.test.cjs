const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { loadFromRoot } = require("./ts-loader.cjs");

const { recipes, orderedSkills, stages, challenges, recipeCategories } = loadFromRoot("data/index.ts");
const { getRecipeGuide } = loadFromRoot("data/recipe-guides.ts");
const { pantryEntries } = loadFromRoot("data/pantry-guide.ts");

test("cuisine categories cover all 3 active cuisines with expected counts", () => {
  assert.equal(recipeCategories.length, 3);
  assert.equal(recipes.filter((r) => r.categoryId === "chinese").length, 37);
  assert.equal(recipes.filter((r) => r.categoryId === "western").length, 13);
  assert.equal(recipes.filter((r) => r.categoryId === "japanese").length, 11);
  assert.equal(recipes.length, 61);
});

test("every recipe has a complete guide with at least 1 key step and verified images", () => {
  const illustrationsDir = path.resolve(__dirname, "..", "public", "tutorials", "illustrations");
  for (const recipe of recipes) {
    const steps = getRecipeGuide(recipe.id);
    assert.ok(steps.length >= 3, `${recipe.id} should have at least 3 guide steps`);
    assert.ok(steps.some((s) => s.isKeyStep), `${recipe.id} should highlight at least 1 key step`);
    for (const step of steps) {
      if (step.visual) {
        assert.ok(
          fs.existsSync(path.join(illustrationsDir, `${step.visual.illustration}.webp`)),
          `${recipe.id} visual ${step.visual.illustration}.webp must exist`,
        );
      }
    }
  }
});

test("roadmap structure and pantry encyclopedia are complete", () => {
  assert.equal(stages.length, 5);
  assert.equal(orderedSkills.length, 21);
  assert.equal(challenges.length, 5);
  assert.ok(pantryEntries.length >= 15);
});
