export type Condition = "calibrated" | "uncalibrated";
export type ImageSet = "day" | "evening";
export type OvenId = "a" | "b" | "c";
export type Group = 1 | 2 | 3 | 4;
export type BlockIndex = 0 | 1;

export type Block = {
  condition: Condition;
  imageSet: ImageSet;
};

export type StepId =
  | "consent"
  | "preSurvey"
  | "darkCalibration"
  | "lightCalibration"
  | "tint"
  | "blockIntro"
  | "gutPick"
  | "rating"
  | "methodCheck"
  | "ranking"
  | "done";

export type FlowStep = {
  id: StepId;
  block?: BlockIndex;
};

// One round of a calibration slider, in slider units: levels (0 to 255) for dark and
// light, colour shift for tint. `value` is the physical value that was shown.
export type CalibrationRound = {
  trackMin: number;
  trackMax: number;
  start: number;
  value: number;
};

export type CalibrationResult = {
  trials: number[];
  value: number;
  consistent: boolean;
  rounds?: CalibrationRound[];
};

export type Attribute = "modern" | "premium" | "innovative" | "cozy";