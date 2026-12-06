"use client";

import { useEffect, useMemo, useState } from "react";
import { useStudy } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { studyConfig } from "@/config/study.config";
import { computeCorrection, correctImage } from "@/lib/correction";
import type { CalibrationResult } from "@/lib/types";
import LevelSlider from "@/components/ui/LevelSlider";

export default function DebugClient() {
  const hydrated = useHydrated();
  const answers = useStudy((s) => s.answers);
  const ref = studyConfig.reference;
  const cal = studyConfig.calibration;

  // Dark and light in levels (0 to the largest track maximum), tint as a shift.
  const levelMax = cal.maxLevel.max;
  const tintMax = cal.tintRange + cal.tintPad.max;
  const [dark, setDark] = useState(ref.darkThreshold * 255);
  const [light, setLight] = useState(ref.lightGap * 255);
  const [tint, setTint] = useState(ref.tint);
  const [src, setSrc] = useState(studyConfig.stimulusPath("day", "a"));
  const [corrected, setCorrected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const savedDark = answers.calibrationDark as CalibrationResult | undefined;
  const savedLight = answers.calibrationLight as CalibrationResult | undefined;
  const savedTint = answers.calibrationTint as CalibrationResult | undefined;

  const params = useMemo(
    () => computeCorrection({ dark: dark / 255, light: light / 255, tint }),
    [dark, light, tint]
  );

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;

    correctImage(src, params)
      .then((u) => {
        if (cancelled) {
          URL.revokeObjectURL(u);
          return;
        }
        url = u;
        setCorrected(u);
        setError(null);
      })
      .catch(() => setError("Could not load the image. Check the file path or pick a file."));

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src, params]);

  function applySaved() {
    if (!savedDark || !savedLight || !savedTint) return;
    setDark(savedDark.value * 255);
    setLight(savedLight.value * 255);
    setTint(savedTint.value);
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-5 py-8">
      <h1 className="font-display text-3xl">Correction debug</h1>

      <section className="space-y-2 rounded-2xl border border-line bg-card p-4 text-sm">
        <h2 className="font-medium">Saved calibration in this tab</h2>
        {hydrated && savedDark && savedLight && savedTint ? (
          <>
            <p>Dark: {savedDark.value.toFixed(4)} ({(savedDark.value * 255).toFixed(1)} levels), consistent: {String(savedDark.consistent)}</p>
            <p>Light: {savedLight.value.toFixed(4)} ({(savedLight.value * 255).toFixed(1)} levels), consistent: {String(savedLight.consistent)}</p>
            <p>Tint: {savedTint.value.toFixed(3)}, consistent: {String(savedTint.consistent)}</p>
            <button onClick={applySaved} className="underline">
              Use these values
            </button>
          </>
        ) : (
          <p className="text-muted">None yet. Run the calibration at /test in this tab first.</p>
        )}
      </section>

      <section className="space-y-5">
        <div className="space-y-1">
          <p className="text-sm">Dark threshold: {dark.toFixed(2)} levels (reference {(ref.darkThreshold * 255).toFixed(1)})</p>
          <LevelSlider value={dark} min={0} max={levelMax} step={cal.levelStep} buttonStep={cal.levelButtonStep} label="Dark threshold" onChange={setDark} />
        </div>
        <div className="space-y-1">
          <p className="text-sm">Light gap: {light.toFixed(2)} levels (reference {(ref.lightGap * 255).toFixed(1)})</p>
          <LevelSlider value={light} min={0} max={levelMax} step={cal.levelStep} buttonStep={cal.levelButtonStep} label="Light gap" onChange={setLight} />
        </div>
        <div className="space-y-1">
          <p className="text-sm">Tint: {tint.toFixed(4)} (reference {ref.tint.toFixed(2)})</p>
          <LevelSlider value={tint} min={-tintMax} max={tintMax} step={cal.tintStep} buttonStep={cal.tintButtonStep} label="Tint" onChange={setTint} />
        </div>

        <p className="rounded-xl bg-card p-3 font-mono text-xs">
          γ shadow {params.gammaShadow.toFixed(2)} · γ highlight {params.gammaHighlight.toFixed(2)} ·
          tint {params.tintShift.toFixed(2)} · gains R {params.gains[0].toFixed(3)} G {params.gains[1].toFixed(3)} B {params.gains[2].toFixed(3)}
        </p>

        <label className="block text-sm">
          Test with another image:{" "}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setSrc(URL.createObjectURL(file));
            }}
          />
        </label>
      </section>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <section className="grid gap-4 md:grid-cols-2">
        <figure className="space-y-2">
          <figcaption className="text-sm text-muted">Original</figcaption>
          <div className="rounded-2xl bg-stimulus p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="Original" className="w-full" />
          </div>
        </figure>
        <figure className="space-y-2">
          <figcaption className="text-sm text-muted">Corrected</figcaption>
          <div className="rounded-2xl bg-stimulus p-3">
            {corrected ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={corrected} alt="Corrected" className="w-full" />
            ) : (
              <p className="p-6 text-sm text-muted">Processing…</p>
            )}
          </div>
        </figure>
      </section>
    </main>
  );
}