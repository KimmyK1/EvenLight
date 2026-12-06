import type { Block, BlockIndex, FlowStep, Group } from "./types";

const GROUPS: Record<Group, [Block, Block]> = {
  1: [{ condition: "calibrated", imageSet: "day" }, { condition: "uncalibrated", imageSet: "evening" }],
  2: [{ condition: "calibrated", imageSet: "evening" }, { condition: "uncalibrated", imageSet: "day" }],
  3: [{ condition: "uncalibrated", imageSet: "day" }, { condition: "calibrated", imageSet: "evening" }],
  4: [{ condition: "uncalibrated", imageSet: "evening" }, { condition: "calibrated", imageSet: "day" }],
};

export function getBlock(group: Group, index: BlockIndex): Block {
  return GROUPS[group][index];
}

const blockSteps = (block: BlockIndex): FlowStep[] => [
  { id: "blockIntro", block },
  { id: "gutPick", block },
  { id: "rating", block },
  { id: "methodCheck", block },
];

export const FLOW: FlowStep[] = [
  { id: "consent" },
  { id: "preSurvey" },
  { id: "darkCalibration" },
  { id: "lightCalibration" },
  { id: "tint" },
  ...blockSteps(0),
  ...blockSteps(1),
  { id: "ranking" },
  { id: "done" },
];