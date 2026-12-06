import type { ComponentType } from "react";
import type { FlowStep, StepId } from "@/lib/types";
import PlaceholderStep from "./PlaceholderStep";

export type StepProps = { step: FlowStep };

export const STEP_COMPONENTS: Record<StepId, ComponentType<StepProps>> = {
  consent: PlaceholderStep,
  preSurvey: PlaceholderStep,
  darkCalibration: PlaceholderStep,
  lightCalibration: PlaceholderStep,
  tint: PlaceholderStep,
  blockIntro: PlaceholderStep,
  gutPick: PlaceholderStep,
  rating: PlaceholderStep,
  methodCheck: PlaceholderStep,
  ranking: PlaceholderStep,
  done: PlaceholderStep,
};