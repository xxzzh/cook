const fs = require("node:fs");
const path = require("node:path");
const { loadFromRoot } = require("../tests/ts-loader.cjs");

const root = path.resolve(__dirname, "..");
const { getGlobalSearchItems } = loadFromRoot("lib/search-index.ts");
const { recipes } = loadFromRoot("data/index.ts");

const items = getGlobalSearchItems();
const outPath = path.join(root, "public", "search-index.json");
const json = JSON.stringify(items);
fs.writeFileSync(outPath, json, "utf8");

// Keep manifest.webmanifest recipe count synced with single source of truth
const manifestPath = path.join(root, "public", "manifest.webmanifest");
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  manifest.description = `面向厨房小白的系统炒菜路线：中餐、西餐、日餐 ${recipes.length} 道家常菜、8 系列智能一周排菜与灶台专注模式。`;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
}

console.log(
  `已生成静态搜索索引 public/search-index.json（${items.length} 条，${(Buffer.byteLength(json, "utf8") / 1024).toFixed(1)} KB），同步 manifest 菜谱数为 ${recipes.length} 道。`,
);
