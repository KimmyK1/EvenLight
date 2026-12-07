"use client";

import { useState } from "react";
import { useStudy } from "@/lib/store";
import { studyConfig } from "@/config/study.config";
import { summarize } from "@/lib/calibration";
import { calibrationTracks, physicalLevel } from "@/lib/calibrationTrack";
import type { CalibrationRound } from "@/lib/types";
import Button from "@/components/ui/Button";
import LevelSlider from "@/components/ui/LevelSlider";
import StepLayout from "@/components/ui/StepLayout";
import StimulusFrame from "@/components/ui/StimulusFrame";

type Mode = "dark" | "light";

const COPY: Record<Mode, { stepId: string; title: string; text: string }> = {
  dark: {
    stepId: "darkCalibration",
    title: "Screen check 1 of 3",
    text: "Adjust the slider until the dark circle is only just visible against the black square.",
  },
  light: {
    stepId: "lightCalibration",
    title: "Screen check 2 of 3",
    text: "Adjust the slider until the light circle is only just visible against the white square.",
  },
};

export default function ThresholdStep({ mode }: { mode: Mode }) {
  const cfg = studyConfig.calibration;
  const tolerance = (mode === "dark" ? cfg.tolerance.dark : cfg.tolerance.light) / 255;

  const sessionId = useStudy((s) => s.sessionId) ?? "";
  const next = useStudy((s) => s.next);
  const saveAnswer = useStudy((s) => s.saveAnswer);

  const [tracks] = useState(() => calibrationTracks("level", sessionId, COPY[mode].stepId));
  const [round, setRound] = useState(0);
  const [thumb, setThumb] = useState(tracks[0].start);
  const [moved, setMoved] = useState(false);
  const [rounds, setRounds] = useState<CalibrationRound[]>([]);

  const track = tracks[round];
  const level = physicalLevel(thumb);
  const background = mode === "dark" ? 0 : 255;
  const circle = mode === "dark" ? level : 255 - level;

  function handleChange(v: number) {
    setThumb(v);
    setMoved(true);
  }

  function handleDone() {
    const updated: CalibrationRound[] = [
      ...rounds,
      { trackMin: track.min, trackMax: track.max, start: track.start, value: level },
    ];

    if (round === 0) {
      setRounds(updated);
      setRound(1);
      setThumb(tracks[1].start);
      setMoved(false);
      return;
    }

    const trials = updated.map((r) => r.value / 255);
    saveAnswer(mode === "dark" ? "calibrationDark" : "calibrationLight", {
      ...summarize(trials, tolerance),
      rounds: updated,
    });
    next();
  }

  return (
    <StepLayout
      title={COPY[mode].title}
      meta={`Round ${round + 1} of 2`}
      description={<p>{COPY[mode].text}</p>}
      actions={
        <Button disabled={!moved} onClick={handleDone}>
          {round === 0 ? "Next round" : "Continue"}
        </Button>
      }
    >
      <StimulusFrame
        shape="square"
        // The outline sits outside the square, so the pattern pixels are unchanged.
        className={mode === "light" ? "outline-1 outline-line" : ""}
        style={{ backgroundColor: `rgb(${background} ${background} ${background})` }}
      >
        <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
          <circle cx="50" cy="50" r="18" style={{ fill: `rgb(${circle} ${circle} ${circle})` }} />
        </svg>
      </StimulusFrame>

      <div className="space-y-3">
        <LevelSlider
          key={round}
          value={thumb}
          min={track.min}
          max={track.max}
          step={track.step}
          buttonStep={track.buttonStep}
          label="Circle visibility"
          variant={mode === "dark" ? "level" : "levelInverted"}
          onChange={handleChange}
        />
        {process.env.NODE_ENV === "development" && (
          <p className="font-mono text-xs text-muted">
            Debug: thumb {thumb} on [{track.min}, {track.max}], level {level} / 255 ={" "}
            {(level / 255).toFixed(4)}
          </p>
        )}
      </div>
    </StepLayout>
  );
}