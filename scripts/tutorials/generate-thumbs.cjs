const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const srcDir = path.resolve(__dirname, "..", "..", "public", "tutorials", "illustrations");
const outDir = path.resolve(__dirname, "..", "..", "public", "tutorials", "thumbs");

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(srcDir).filter((f) => f.endsWith(".webp"));
  let srcBytes = 0;
  let outBytes = 0;

  for (const file of files) {
    const srcPath = path.join(srcDir, file);
    const outPath = path.join(outDir, file);
    srcBytes += fs.statSync(srcPath).size;

    await sharp(srcPath)
      .resize({ width: 180, height: 180, fit: "cover", position: "centre" })
      .webp({ quality: 72, effort: 5 })
      .toFile(outPath);

    outBytes += fs.statSync(outPath).size;
  }

  console.log(
    `已生成 ${files.length} 张轻量缩略图 (public/tutorials/thumbs/)：原图 ${(srcBytes / 1024 / 1024).toFixed(2)} MB -> 缩略图 ${(outBytes / 1024).toFixed(1)} KB（压缩比 ${((1 - outBytes / srcBytes) * 100).toFixed(1)}%）`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
