import type { ImageSet, OvenId } from "@/lib/types";

export const studyConfig = {
  ovens: ["a", "b", "c"] as const,
  imageSets: ["day", "evening"] as const,
  attributes: ["modern", "premium", "innovative", "cozy"] as const,
  ratingScale: { min: 1, max: 7 },
  gutPickMs: 3000,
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

  // Measured on the reference setup. Placeholder values until step 5.
  reference: { darkThreshold: 0.04, lightGap: 0.03 },
  limits: { gammaMin: 0.6, gammaMax: 1.4, tintMax: 0.15 },

  stimulusPath: (set: ImageSet, oven: OvenId) => `/stimuli/${set}-${oven}.jpg`,
  catchPath: (set: ImageSet) => `/stimuli/${set}-a-catch.jpg`,
};