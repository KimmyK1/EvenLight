"use client";

import { useState } from "react";
import { useStudy } from "@/lib/store";
import { studyConfig } from "@/config/study.config";
import { summarize } from "@/lib/calibration";
import Button from "@/components/ui/Button";
import LevelSlider from "@/components/ui/LevelSlider";

export default function TintStep() {
  const { tintRange, tintGrey, tolerance } = studyConfig.calibration;

  const next = useStudy((s) => s.next);
  const saveAnswer = useStudy((s) => s.saveAnswer);

  const [round, setRound] = useState(0);
  const [shift, setShift] = useState(-tintRange); // round 1 starts very blue
  const [moved, setMoved] = useState(false);
  const [trials, setTrials] = useState<number[]>([]);

  // Positive shift = warmer (more red, less blue). Negative = bluer.
  const r = Math.round(tintGrey * (1 + shift));
  const g = tintGrey;
  const b = Math.round(tintGrey * (1 - shift));

  function handleChange(v: number) {
    setShift(v);
    setMoved(true);
  }

  function handleDone() {
    const updated = [...trials, shift];

    if (round === 0) {
      setTrials(updated);
      setRound(1);
      setShift(tintRange); // round 2 starts very warm
      setMoved(false);
      return;
    }

    saveAnswer("calibrationTint", summarize(updated, tolerance.tint));
    next();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl">Screen check 3 of 3</h1>
        <p className="text-sm text-muted">
          Adjust the slider until the square looks plain grey, with no blue or yellow tint.
        </p>
        <p className="text-xs text-muted">Round {round + 1} of 2</p>
      </div>

      <div
        className="mx-auto aspect-square w-full max-w-sm rounded-2xl"
        style={{ backgroundColor: `rgb(${r},${g},${b})` }}
      />

      <div className="space-y-2">
        <LevelSlider
          value={shift}
          min={-tintRange}
          max={tintRange}
          step={0.01}
          label="Colour of the square"
          onChange={handleChange}
        />
              {process.env.NODE_ENV === "development" && (
        <p className="text-xs text-muted">
          Debug: shift {shift.toFixed(2)} (rgb {r}, {g}, {b})
        </p>
      )}
        <div className="flex justify-between px-14 text-xs text-muted">
          <span>Bluer</span>
          <span>Warmer</span>
        </div>
      </div>

      <Button disabled={!moved} onClick={handleDone}>
        {round === 0 ? "Next round" : "Continue"}
      </Button>
    </div>
  );
}