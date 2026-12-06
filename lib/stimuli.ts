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

type CacheEntry = { paramsKey: string; promise: Promise<StimulusSet> };

// One entry per block. If the correction changes (for example a new session in the same
// tab), the old images are replaced and their blob URLs released.
const cache = new Map<string, CacheEntry>();

function release(promise: Promise<StimulusSet>) {
  promise
    .then((set) => Object.values(set).forEach((url) => URL.revokeObjectURL(url)))
    .catch(() => {});
}

// Every image goes through the canvas, also in the uncalibrated block (with IDENTITY),
// so the correction is the only difference between the blocks.
export function prepareBlockImages(block: Block, params: CorrectionParams): Promise<StimulusSet> {
  const key = `${block.imageSet}-${block.condition}`;
  const paramsKey = JSON.stringify(params);
  const existing = cache.get(key);
  if (existing?.paramsKey === paramsKey) return existing.promise;
  if (existing) release(existing.promise);

  const names: StimulusName[] = [...studyConfig.ovens, "catch"];
  const pathFor = (name: StimulusName) =>
    name === "catch"
      ? studyConfig.catchPath(block.imageSet)
      : studyConfig.stimulusPath(block.imageSet, name);

  const promise = (async () => {
    const results = await Promise.allSettled(
      names.map(async (name) => {
        const url = await correctImage(pathFor(name), params);
        try {
          const img = new Image();
          img.src = url;
          await img.decode();
        } catch (err) {
          URL.revokeObjectURL(url);
          throw err;
        }
        return [name, url] as const;
      })
    );

    // If one image failed, release the ones that worked so nothing is left behind.
    const failed = results.find((r) => r.status === "rejected");
    if (failed) {
      for (const r of results) if (r.status === "fulfilled") URL.revokeObjectURL(r.value[1]);
      throw failed.reason;
    }
    const entries = results.map((r) => (r as PromiseFulfilledResult<readonly [StimulusName, string]>).value);
    return Object.fromEntries(entries) as StimulusSet;
  })();

  cache.set(key, { paramsKey, promise });
  promise.catch(() => {
    if (cache.get(key)?.promise === promise) cache.delete(key);
  });
  return promise;
}

// Drops a block's prepared images (for example after an <img> failed to show one), so the
// next prepareBlockImages call builds them again.
export function invalidateBlockImages(block: Block) {
  const key = `${block.imageSet}-${block.condition}`;
  const existing = cache.get(key);
  if (!existing) return;
  cache.delete(key);
  release(existing.promise);
}