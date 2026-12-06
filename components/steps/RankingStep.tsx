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
import StepLayout from "@/components/ui/StepLayout";
import StimulusError from "@/components/ui/StimulusError";

const PLACES = ["1st", "2nd", "3rd"];
const MIN_REASON = 10;
const MAX_REASON = 1000;

export default function RankingStep() {
  const group = useStudy((s) => s.group) as Group;
  const sessionId = useStudy((s) => s.sessionId) ?? "";
  const saveAnswer = useStudy((s) => s.saveAnswer);
  const next = useStudy((s) => s.next);

  // Show the ovens as they looked in the participant's calibrated block.
  const calibratedIndex: BlockIndex = getBlock(group, 0).condition === "calibrated" ? 0 : 1;
  const { block, images, error, fail, retry } = useBlockImages(calibratedIndex);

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
    <StepLayout
      title="Your ranking"
      description={
        <p>Tap the ovens in order, from your favourite to your least favourite. Tap again to undo.</p>
      }
      actions={
        error ? (
          <Button onClick={retry}>Try again</Button>
        ) : (
          <Button disabled={!complete || !images} onClick={handleContinue}>
            Continue
          </Button>
        )
      }
    >
      {error ? (
        <div className="rounded-2xl bg-stimulus">
          <StimulusError />
        </div>
      ) : (
        <div className="mx-auto grid w-full max-w-[57dvh] gap-3 md:max-w-none md:grid-cols-3">
          {display.map((oven, i) => {
            const place = ranking.indexOf(oven);
            return (
              <button
                key={oven}
                type="button"
                disabled={!images}
                aria-pressed={place >= 0}
                aria-label={place >= 0 ? `Picture ${i + 1}, ranked ${PLACES[place]}` : `Picture ${i + 1}`}
                onClick={() => toggle(oven)}
                className={`relative overflow-hidden rounded-2xl border-2 bg-stimulus p-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  place >= 0 ? "border-accent" : "border-transparent"
                }`}
              >
                {images ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={images[oven]}
                    alt=""
                    onError={fail}
                    className="aspect-[1600/1067] w-full object-contain"
                  />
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
      )}

      <div>
        <label htmlFor="reason" className="mb-3 block font-medium">
          Why did you rank your favourite first?
        </label>
        <textarea
          id="reason"
          rows={4}
          maxLength={MAX_REASON}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-xl border border-line bg-card px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          placeholder="For example what you liked about the light. Please don't write names or personal details."
        />
      </div>
    </StepLayout>
  );
}