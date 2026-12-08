const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { lessons } = require("./lesson-scripts.cjs");
const manifest = require("../../data/tutorial-videos.json");

const root = path.resolve(__dirname, "../../public/tutorials");
const illustrations = new Set();
let videos = 0;

assert.equal(Object.keys(manifest).length, lessons.length, "媒体清单与课程数量不一致");

for (const lesson of lessons) {
  const entry = manifest[lesson.id];
  assert.ok(entry, `缺少教程 ${lesson.id}`);
  assert.equal(entry.illustration, lesson.illustration, `封面配图未更新 ${lesson.id}`);
  assert.equal(entry.chapters.length, lesson.scenes.length, `章节数不一致 ${lesson.id}`);
  illustrations.add(entry.illustration);

  entry.chapters.forEach((chapter, index) => {
    const expected = lesson.scenes[index];
    assert.equal(chapter.text, expected.text, `图解文字未更新 ${lesson.id} ${index + 1}`);
    assert.equal(chapter.label, expected.label, `章节标题未更新 ${lesson.id} ${index + 1}`);
    assert.equal(chapter.picture.illustration, expected.picture?.illustration ?? lesson.illustration, `步骤配图未更新 ${lesson.id} ${index + 1}`);
    assert.ok(chapter.picture.alt.trim(), `步骤配图缺少描述 ${lesson.id} ${index + 1}`);
    if (entry.durationSeconds !== null) {
      assert.ok(Number.isFinite(chapter.startSeconds) && (index === 0 ? chapter.startSeconds === 0 : chapter.startSeconds > entry.chapters[index - 1].startSeconds), `章节时间无效 ${lesson.id}`);
    }
    illustrations.add(chapter.picture.illustration);
  });

  if (entry.durationSeconds === null) continue;
  assert.ok(Number.isInteger(entry.durationSeconds) && entry.durationSeconds > entry.chapters.at(-1).startSeconds, `视频时长有误 ${lesson.id}`);
  const mp4 = fs.readFileSync(path.join(root, "videos", `${lesson.id}.mp4`));
  assert.equal(mp4.toString("ascii", 4, 8), "ftyp", `视频文件格式有误 ${lesson.id}`);
  const vtt = fs.readFileSync(path.join(root, "videos", `${lesson.id}.vtt`), "utf8");
  assert.ok(/^WEBVTT\r?\n/.test(vtt) && vtt.includes(" --> "), `字幕文件格式有误 ${lesson.id}`);
  assert.ok(vtt.includes(`${lesson.title}。${lesson.scenes[0].text}`), `字幕开头与课程标题不一致 ${lesson.id}`);
  for (const { text, signal } of lesson.scenes) {
    assert.ok(vtt.includes(text) && (!signal || vtt.includes(signal)), `字幕与课程不一致 ${lesson.id}`);
  }
  videos++;
}

for (const illustration of illustrations) {
  const file = fs.readFileSync(path.join(root, "illustrations", `${illustration}.webp`));
  assert.equal(file.toString("ascii", 8, 12), "WEBP", `配图文件格式有误 ${illustration}`);
}

console.log(`已核对 ${lessons.length} 个教程、${videos} 段 MP4 与字幕、${illustrations.size} 张已引用的配图。`);
