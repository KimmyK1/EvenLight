"use client";

import { useState } from "react";
import { useStudy } from "@/lib/store";
import { studyConfig } from "@/config/study.config";
import { summarize } from "@/lib/calibration";
import { calibrationTracks } from "@/lib/calibrationTrack";
import type { CalibrationRound } from "@/lib/types";
import Button from "@/components/ui/Button";
import LevelSlider from "@/components/ui/LevelSlider";
import StepLayout from "@/components/ui/StepLayout";
import StimulusFrame from "@/components/ui/StimulusFrame";

export default function TintStep() {
  const { tintGrey, tolerance } = studyConfig.calibration;

  const sessionId = useStudy((s) => s.sessionId) ?? "";
  const next = useStudy((s) => s.next);
  const saveAnswer = useStudy((s) => s.saveAnswer);

  const [tracks] = useState(() => calibrationTracks("tint", sessionId, "tint"));
  const [round, setRound] = useState(0);
  const [shift, setShift] = useState(tracks[0].start);
  const [moved, setMoved] = useState(false);
  const [rounds, setRounds] = useState<CalibrationRound[]>([]);

  const track = tracks[round];

  // The slider value is the colour shift itself. Positive = warmer (more red, less blue).
  const r = tintGrey * (1 + shift);
  const g = tintGrey;
  const b = tintGrey * (1 - shift);

  function handleChange(v: number) {
    setShift(v);
    setMoved(true);
  }

  function handleDone() {
    const updated: CalibrationRound[] = [
      ...rounds,
      { trackMin: track.min, trackMax: track.max, start: track.start, value: shift },
    ];

    if (round === 0) {
      setRounds(updated);
      setRound(1);
      setShift(tracks[1].start);
      setMoved(false);
      return;
    }

    saveAnswer("calibrationTint", {
      ...summarize(
        updated.map((x) => x.value),
        tolerance.tint
      ),
      rounds: updated,
    });
    next();
  }

  return (
    <StepLayout
      title="Screen check 3 of 3"
      meta={`Round ${round + 1} of 2`}
      description={
        <p>Adjust the slider until the square looks plain grey, with no blue or yellow tint.</p>
      }
      actions={
        <Button disabled={!moved} onClick={handleDone}>
          {round === 0 ? "Next round" : "Continue"}
        </Button>
      }
    >
      <StimulusFrame shape="square" style={{ backgroundColor: `rgb(${r} ${g} ${b})` }} />

      <div className="space-y-2">
        <LevelSlider
          key={round}
          value={shift}
          min={track.min}
          max={track.max}
          step={track.step}
          buttonStep={track.buttonStep}
          label="Colour of the square"
          variant="tint"
          onChange={handleChange}
        />
        <div className="flex justify-between px-3 text-xs text-muted" aria-hidden="true">
          <span>Bluer</span>
          <span>Warmer</span>
        </div>
        {process.env.NODE_ENV === "development" && (
          <p className="font-mono text-xs text-muted">
            Debug: shift {shift} on [{track.min}, {track.max}] (rgb {r.toFixed(2)}, {g},{" "}
            {b.toFixed(2)})
          </p>
        )}
      </div>
    </StepLayout>
  );
}