"use client";

import { useState } from "react";
import { useStudy } from "@/lib/store";
import { studyConfig } from "@/config/study.config";
import { summarize } from "@/lib/calibration";
import Button from "@/components/ui/Button";
import LevelSlider from "@/components/ui/LevelSlider";

type Mode = "dark" | "light";

const COPY: Record<Mode, { title: string; text: string }> = {
  dark: {
    title: "Screen check 1 of 3",
    text: "Adjust the slider until the dark circle is only just visible against the black square.",
  },
  light: {
    title: "Screen check 2 of 3",
    text: "Adjust the slider until the light circle is only just visible against the white square.",
  },
};

export default function ThresholdStep({ mode }: { mode: Mode }) {
  const cfg = studyConfig.calibration;
  const max = mode === "dark" ? cfg.darkMaxLevel : cfg.lightMaxLevel;
  const tolerance = (mode === "dark" ? cfg.tolerance.dark : cfg.tolerance.light) / 255;

  const next = useStudy((s) => s.next);
  const saveAnswer = useStudy((s) => s.saveAnswer);

  const [round, setRound] = useState(0);
  const [level, setLevel] = useState(0); // round 1 starts invisible
  const [moved, setMoved] = useState(false);
  const [trials, setTrials] = useState<number[]>([]);

  const background = mode === "dark" ? 0 : 255;
  const circle = mode === "dark" ? level : 255 - level;

  function handleChange(v: number) {
    setLevel(v);
    setMoved(true);
  }

  function handleDone() {
    const updated = [...trials, level / 255];

    if (round === 0) {
      setTrials(updated);
      setRound(1);
      setLevel(max); // round 2 starts clearly visible
      setMoved(false);
      return;
    }

    saveAnswer(
      mode === "dark" ? "calibrationDark" : "calibrationLight",
      summarize(updated, tolerance)
    );
    next();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl">{COPY[mode].title}</h1>
        <p className="text-sm text-muted">{COPY[mode].text}</p>
        <p className="text-xs text-muted">Round {round + 1} of 2</p>
      </div>

      <div
        className="mx-auto aspect-square w-full max-w-sm rounded-2xl"
        style={{ backgroundColor: `rgb(${background},${background},${background})` }}
      >
        <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
          <circle cx="50" cy="50" r="18" fill={`rgb(${circle},${circle},${circle})`} />
        </svg>
      </div>

      <LevelSlider
      
        value={level}
        min={0}
        max={max}
        label="Circle visibility"
        onChange={handleChange}
      />
            {process.env.NODE_ENV === "development" && (
        <p className="text-xs text-muted">
          Debug: level {level} / 255 = {(level / 255).toFixed(3)}
        </p>
      )}

      <Button disabled={!moved} onClick={handleDone}>
        {round === 0 ? "Next round" : "Continue"}
      </Button>
    </div>
  );
}