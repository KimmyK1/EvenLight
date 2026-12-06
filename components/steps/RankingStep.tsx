"use client";

import { useEffect, useRef, useState } from "react";
import { useStudy } from "@/lib/store";
import { getBlock } from "@/lib/flow";
import { useBlockImages } from "@/lib/useBlockImages";
import { seededShuffle } from "@/lib/randomize";
import { studyConfig } from "@/config/study.config";
import { now } from "@/lib/time";
import type { BlockIndex, Group, OvenId } from "@/lib/types";
import Button from "@/components/ui/Button";

const PLACES = ["1st", "2nd", "3rd"];
const MIN_REASON = 10;

export default function RankingStep() {
  const group = useStudy((s) => s.group) as Group;
  const sessionId = useStudy((s) => s.sessionId) ?? "";
  const saveAnswer = useStudy((s) => s.saveAnswer);
  const next = useStudy((s) => s.next);

  // Show the ovens as they looked in the participant's calibrated block.
  const calibratedIndex: BlockIndex = getBlock(group, 0).condition === "calibrated" ? 0 : 1;
  const { block, images } = useBlockImages(calibratedIndex);

  const [display] = useState<OvenId[]>(() => seededShuffle(studyConfig.ovens, `${sessionId}-rank`));
  const [ranking, setRanking] = useState<OvenId[]>([]);
  const [reason, setReason] = useState("");
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = now();
  }, []);

  function toggle(oven: OvenId) {
    setRanking((r) => (r.includes(oven) ? r.filter((o) => o !== oven) : [...r, oven]));
  }

  const complete = ranking.length === display.length && reason.trim().length >= MIN_REASON;

  function handleContinue() {
    saveAnswer("ranking", {
      displayOrder: display,
      ranking,
      reason: reason.trim(),
      imageSet: block.imageSet,
      rtMs: Math.round(now() - startedAt.current),
    });
    next();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl">Your ranking</h1>
        <p className="text-sm text-muted">
          Tap the ovens in order, from your favourite to your least favourite. Tap again to undo.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {display.map((oven) => {
          const place = ranking.indexOf(oven);
          return (
            <button
              key={oven}
              type="button"
              onClick={() => toggle(oven)}
              className={`relative overflow-hidden rounded-2xl border-2 bg-stimulus p-2 transition ${
                place >= 0 ? "border-accent" : "border-transparent"
              }`}
            >
              {images ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={images[oven]} alt="Oven" className="w-full" />
              ) : (
                <div className="aspect-[1600/1067] w-full" />
              )}
              {place >= 0 && (
                <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-sm font-medium text-bg">
                  {PLACES[place]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div>
        <label htmlFor="reason" className="mb-2 block font-medium">
          Why did you rank your favourite first?
        </label>
        <textarea
          id="reason"
          rows={4}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-xl border border-line bg-card px-4 py-3 text-sm"
          placeholder="For example what you liked about the light. Please don't write names or personal details."
        />
      </div>

      <Button disabled={!complete} onClick={handleContinue}>
        Continue
      </Button>
    </div>
  );
}