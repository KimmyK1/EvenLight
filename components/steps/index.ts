import type { ComponentType } from "react";
import type { FlowStep, StepId } from "@/lib/types";
import PlaceholderStep from "./PlaceholderStep";
import ConsentStep from "./ConsentStep";
import PreSurveyStep from "./PreSurveyStep";
import DarkCalibrationStep from "./DarkCalibrationStep";
import LightCalibrationStep from "./LightCalibrationStep";
import TintStep from "./TintStep";
import BlockIntroStep from "./BlockIntroStep";
import GutPickStep from "./GutPickStep";
import RatingStep from "./RatingStep";
import MethodCheckStep from "./MethodCheck";
import RankingStep from "./RankingStep";
import DoneStep from "./DoneStep";

export type StepProps = { step: FlowStep };

export const STEP_COMPONENTS: Record<StepId, ComponentType<StepProps>> = {
  consent: ConsentStep,
  preSurvey: PreSurveyStep,
  darkCalibration: DarkCalibrationStep,
  lightCalibration: LightCalibrationStep,
  tint: TintStep,
  blockIntro: BlockIntroStep,
  gutPick: GutPickStep,
  rating: RatingStep,
  methodCheck: MethodCheckStep,
  ranking: RankingStep,
  done: DoneStep,
};