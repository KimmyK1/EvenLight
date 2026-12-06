import type { ImageSet, OvenId } from "@/lib/types";

export const studyConfig = {
  ovens: ["a", "b", "c"] as const,
  imageSets: ["day", "evening"] as const,
  attributes: ["modern", "premium", "innovative", "cozy"] as const,
  ratingScale: { min: 1, max: 7 },
  gutPickMs: 3000,

  // Measured on the reference setup. Placeholder values until step 5.
  reference: { darkThreshold: 0.04, lightGap: 0.03 },
  limits: { gammaMin: 0.6, gammaMax: 1.4, tintMax: 0.15 },

  stimulusPath: (set: ImageSet, oven: OvenId) => `/stimuli/${set}-${oven}.jpg`,
  catchPath: (set: ImageSet) => `/stimuli/${set}-a-catch.jpg`,
};