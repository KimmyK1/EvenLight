import { studyConfig } from "@/config/study.config";
import { computeCorrection, correctImage, type CorrectionParams } from "./correction";
import type { Block, CalibrationResult, OvenId } from "./types";

export type StimulusName = OvenId | "catch";
export type StimulusSet = Record<StimulusName, string>;

export const IDENTITY: CorrectionParams = {
  gammaShadow: 1,
  gammaHighlight: 1,
  tintShift: 0,
  gains: [1, 1, 1],
};

export function paramsFor(block: Block, answers: Record<string, unknown>): CorrectionParams {
  if (block.condition === "uncalibrated") return IDENTITY;
  const dark = answers.calibrationDark as CalibrationResult | undefined;
  const light = answers.calibrationLight as CalibrationResult | undefined;
  const tint = answers.calibrationTint as CalibrationResult | undefined;
  if (!dark || !light || !tint) return IDENTITY;
  return computeCorrection({ dark: dark.value, light: light.value, tint: tint.value });
}

const cache = new Map<string, Promise<StimulusSet>>();

// Every image goes through the canvas, also in the uncalibrated block (with IDENTITY),
// so the correction is the only difference between the blocks.
export function prepareBlockImages(block: Block, params: CorrectionParams): Promise<StimulusSet> {
  const key = `${block.imageSet}-${block.condition}`;
  const existing = cache.get(key);
  if (existing) return existing;

  const names: StimulusName[] = [...studyConfig.ovens, "catch"];
  const pathFor = (name: StimulusName) =>
    name === "catch"
      ? studyConfig.catchPath(block.imageSet)
      : studyConfig.stimulusPath(block.imageSet, name);

  const promise = (async () => {
    const entries = await Promise.all(
      names.map(async (name) => {
        const url = await correctImage(pathFor(name), params);
        const img = new Image();
        img.src = url;
        await img.decode();
        return [name, url] as const;
      })
    );
    return Object.fromEntries(entries) as StimulusSet;
  })();

  cache.set(key, promise);
  promise.catch(() => cache.delete(key));
  return promise;
}