import manifest from "./tutorial-videos.json";

export type TutorialKind = "skill" | "recipe" | "challenge" | "card" | "safety";

export type TutorialPicture = { illustration: string; alt: string };

type TutorialChapter = { label: string; text: string; picture: TutorialPicture; startSeconds?: number };

type TutorialEntry = { illustration: string; durationSeconds: number | null; chapters: readonly TutorialChapter[] };

export type Tutorial = TutorialEntry & { id: string };

const tutorials: Readonly<Record<string, TutorialEntry | undefined>> = manifest;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function getTutorial(kind: TutorialKind, lessonId: string): Tutorial {
  const id = `${kind}-${lessonId}`;
  const entry = tutorials[id];
  if (!entry) throw new Error(`缺少视频教程 ${id}。请先生成对应的媒体。`);
  return { id, ...entry };
}

export function tutorialIllustration(illustration: string) {
  return `${basePath}/tutorials/illustrations/${illustration}.webp`;
}

export function tutorialFile(id: string, extension: "mp4" | "vtt") {
  return `${basePath}/tutorials/videos/${id}.${extension}`;
}
