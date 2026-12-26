const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export type TutorialPicture = { illustration: string; alt: string };

const skillCoverOverrides: Record<string, string> = {
  stove: "safety-heat-protection",
  separate: "safety-separate-food",
  cleanup: "safety-storage",
  knife: "safety-knife-care",
};

export const cardIllustrations: Record<string, string> = {
  oil: "action-thin-oil",
  "wok-aroma": "pepper-chicken",
  color: "bok-choy",
  sound: "stir-fried-zucchini",
  savory: "soy-glazed-tofu",
  "sweet-sour": "sweet-sour-tofu",
  braise: "scallion-braised-tofu",
  simple: "action-measure",
  garlic: "action-aromatics",
  vinegar: "lemon-broccoli",
  protein: "poached-chicken",
  "firm-tofu": "pan-fried-tofu",
};

export function tutorialIllustration(illustration: string): string {
  return `${basePath}/tutorials/illustrations/${illustration}.webp`;
}

export function tutorialThumb(illustration: string): string {
  return `${basePath}/tutorials/thumbs/${illustration}.webp`;
}

export function getRecipeIllustration(recipeId: string): string {
  return recipeId;
}

export function getSkillIllustration(skillId: string, primaryRecipeId: string): string {
  return skillCoverOverrides[skillId] ?? primaryRecipeId;
}

export function getCardIllustration(cardId: string): string {
  return cardIllustrations[cardId] ?? "action-measure";
}

export function getSafetyIllustration(safetyId: string): string {
  return `safety-${safetyId}`;
}
