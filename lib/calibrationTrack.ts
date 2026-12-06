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

type Range = { min: number; max: number };

// Removes floating point noise such as 0.30000000000000004.
const tidy = (v: number) => Number(v.toFixed(6));

const snap = (v: number, step: number) => tidy(Math.round(v / step) * step);

// Two values from a range that are far apart: a low one in the bottom 40% of the range,
// and a high one at least 60% of the range above it.
function farApart(range: Range, step: number, randLow: () => number, randHigh: () => number) {
  const span = range.max - range.min;
  const low = range.min + randLow() * span * 0.4;
  const highMin = low + span * 0.6;
  const high = highMin + randHigh() * (range.max - highMin);
  return { low: snap(low, step), high: snap(high, step) };
}

export function calibrationTracks(
  kind: CalibrationKind,
  sessionId: string,
  stepId: string
): [Track, Track] {
  const cfg = studyConfig.calibration;
  const rand = [0, 1].map((round) => seededRandom(`${sessionId}-${stepId}-${round}`));

  const startLow = rand[0]() < 0.5;
  const firstGetsShortLowEnd = rand[0]() < 0.5;

  const step = kind === "level" ? cfg.levelStep : cfg.tintStep;
  const buttonStep = kind === "level" ? cfg.levelButtonStep : cfg.tintButtonStep;
  const lowRange = kind === "level" ? cfg.deadZone : cfg.tintPad;
  const highRange = kind === "level" ? cfg.maxLevel : cfg.tintPad;

  const lowEnd = farApart(lowRange, step, rand[0], rand[1]);
  const highEnd = farApart(highRange, step, rand[1], rand[0]);

  // Round A: short lower extension, long upper one. Round B: the opposite.
  const ends = [
    { below: lowEnd.low, above: highEnd.high },
    { below: lowEnd.high, above: highEnd.low },
  ];
  if (kind === "level" || !firstGetsShortLowEnd) ends.reverse();

  const tracks = ends.map(({ below, above }, round) => {
    const min = kind === "level" ? -below : -tidy(cfg.tintRange + below);
    const max = kind === "level" ? above : tidy(cfg.tintRange + above);
    const low = round === 0 ? startLow : !startLow;
    return { min, max, start: low ? min : max, step, buttonStep };
  });

  return [tracks[0], tracks[1]];
}

export const physicalLevel = (thumb: number) => Math.max(0, thumb);