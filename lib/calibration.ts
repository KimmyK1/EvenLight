import type { CalibrationResult } from "./types";

export function summarize(trials: number[], tolerance: number): CalibrationResult {
  const value = trials.reduce((sum, t) => sum + t, 0) / trials.length;
  const spread = Math.max(...trials) - Math.min(...trials);
  return { trials, value, consistent: spread <= tolerance };
}