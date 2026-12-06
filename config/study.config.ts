import type { ImageSet, OvenId } from "@/lib/types";

export const studyConfig = {
  ovens: ["a", "b", "c"] as const,
  imageSets: ["day", "evening"] as const,
  attributes: ["modern", "premium", "innovative", "cozy"] as const,
  ratingScale: { min: 1, max: 7 },
  gutPickMs: 3000,
  fixationMs: 600,

  consent: {
    contactEmail: "Kimmykk@ug.kth.se",
    deleteBy: "30 June 2027",
  },

  preSurvey: {
    countries: [
      "Sweden", "Norway", "Denmark", "Finland", "Germany", "Netherlands",
      "United Kingdom", "France", "Spain", "Italy", "Poland",
      "United States", "India", "China", "Other",
    ],
    ageBands: [
      { value: "18-24", label: "18 to 24" },
      { value: "25-34", label: "25 to 34" },
      { value: "35-44", label: "35 to 44" },
      { value: "45-54", label: "45 to 54" },
      { value: "55-64", label: "55 to 64" },
      { value: "65+", label: "65 or older" },
    ],
    deviceType: [
      { value: "phone", label: "Phone" },
      { value: "tablet", label: "Tablet" },
      { value: "laptop", label: "Laptop" },
      { value: "desktop", label: "Desktop computer" },
    ],
    roomLight: [
      { value: "daylight", label: "Daylight" },
      { value: "lamps", label: "Indoor lamps" },
      { value: "mixed", label: "Both" },
      { value: "dark", label: "Mostly dark" },
    ],
    screenBrightness: [
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
      { value: "unsure", label: "Not sure" },
    ],
    onOffUnsure: [
      { value: "on", label: "On" },
      { value: "off", label: "Off" },
      { value: "unsure", label: "Not sure" },
    ],
  },

  calibration: {
    // Dark and light: each round the track runs from -deadZone to maxLevel (8-bit levels).
    // Anything below 0 shows as level 0, so the start of the track looks the same.
    deadZone: { min: 0, max: 24 },
    maxLevel: { min: 40, max: 80 },
    levelStep: 0.25,      // slider resolution in levels
    levelButtonStep: 1,   // minus and plus buttons
    // Tint: each round the track runs from -(tintRange + a) to (tintRange + b).
    tintRange: 0.3,
    tintPad: { min: 0, max: 0.25 },
    tintStep: 0.0025,
    tintButtonStep: 0.01,
    tintGrey: 128,        // the grey level of the tint patch
    tolerance: {
      dark: 10,           // max difference between rounds, in levels
      light: 10,
      tint: 0.1,
    },
  },

  // Reference setup: acer laptop, brightness 80%, auto-brightness off, Night Shift off, indoor lamp light. Mean of 3 runs, 6 Dec 2026.
  reference: { darkThreshold: 0.018, lightGap: 0.018, tint: -0.02 },
  limits: { gammaMin: 0.6, gammaMax: 1.4, tintMax: 0.15 },

  stimulusPath: (set: ImageSet, oven: OvenId) => `/stimuli/${set}-${oven}.jpg`,
  catchPath: (set: ImageSet) => `/stimuli/${set}-a-catch.jpg`,
};