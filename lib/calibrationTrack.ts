import { studyConfig } from "@/config/study.config";
import { seededRandom } from "./randomize";

export type CalibrationKind = "level" | "tint";

export type Track = {
  min: number;
  max: number;
  start: number;
  step: number;
  buttonStep: number;
};

// Removes floating point noise such as 0.30000000000000004.
const tidy = (v: number) => Number(v.toFixed(6));

const snap = (v: number, step: number) => tidy(Math.round(v / step) * step);

const between = (rand: () => number, range: { min: number; max: number }, step: number) =>
  snap(range.min + rand() * (range.max - range.min), step);

// Builds both rounds of a calibration slider. The seed is `${sessionId}-${stepId}-${round}`.
// Round 1 starts at the low end ("invisible" or "very blue") or the high end ("clearly
// visible" or "very warm"), decided by the round 1 seed. Round 2 starts at the other end.
export function calibrationTracks(
  kind: CalibrationKind,
  sessionId: string,
  stepId: string
): [Track, Track] {
  const cfg = studyConfig.calibration;
  let startLow = true;

  const tracks = [0, 1].map((round) => {
    const rand = seededRandom(`${sessionId}-${stepId}-${round}`);
    let min: number;
    let max: number;
    let step: number;
    let buttonStep: number;

    if (kind === "level") {
      step = cfg.levelStep;
      buttonStep = cfg.levelButtonStep;
      min = -between(rand, cfg.deadZone, step);
      max = between(rand, cfg.maxLevel, step);
    } else {
      step = cfg.tintStep;
      buttonStep = cfg.tintButtonStep;
      min = -tidy(cfg.tintRange + between(rand, cfg.tintPad, step));
      max = tidy(cfg.tintRange + between(rand, cfg.tintPad, step));
    }

    if (round === 0) startLow = rand() < 0.5;
    const low = round === 0 ? startLow : !startLow;
    return { min, max, start: low ? min : max, step, buttonStep };
  });

  return [tracks[0], tracks[1]];
}

// Dark and light: thumb positions below 0 are the dead zone and show as level 0.
export const physicalLevel = (thumb: number) => Math.max(0, thumb);