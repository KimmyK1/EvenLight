"use client";

import { useEffect, useRef, useState } from "react";
import { useStudy } from "@/lib/store";
import { useBlockImages } from "@/lib/useBlockImages";
import { studyConfig } from "@/config/study.config";
import { now } from "@/lib/time";
import type { Attribute, BlockIndex, OvenId } from "@/lib/types";
import Button from "@/components/ui/Button";
import RatingScale from "@/components/ui/RatingScale";
import type { StepProps } from "./index";

type Ratings = Record<OvenId, Partial<Record<Attribute, number>>>;

export default function RatingStep({ step }: StepProps) {
  const index = (step.block ?? 0) as BlockIndex;
  const { images } = useBlockImages(index);
  const saveAnswer = useStudy((s) => s.saveAnswer);
  const next = useStudy((s) => s.next);
  const { min, max } = studyConfig.ratingScale;

  // Same order as the gut pick in this block, so "Oven 2" means the same oven.
  const [order] = useState<OvenId[]>(() => {
    const gut = useStudy.getState().answers[`gutPick${index}`] as { order: OvenId[] } | undefined;
    return gut?.order ?? [...studyConfig.ovens];
  });
  const [position, setPosition] = useState(0);
  const [ratings, setRatings] = useState<Ratings>({ a: {}, b: {}, c: {} });

  const startedAt = useRef(0);
  const rtMs = useRef<number[]>([]);

  useEffect(() => {
    startedAt.current = now();
  }, [position]);

  const oven = order[position];
  const complete = studyConfig.attributes.every((attr) => ratings[oven][attr] !== undefined);

  function rate(attr: Attribute, value: number) {
    setRatings((r) => ({ ...r, [oven]: { ...r[oven], [attr]: value } }));
  }

  function handleNext() {
    rtMs.current.push(Math.round(now() - startedAt.current));
    if (position < order.length - 1) {
      setPosition((p) => p + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    saveAnswer(`rating${index}`, { order, ratings, rtMs: rtMs.current });
    next();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Oven {position + 1}</h1>

      <div className="mx-auto flex aspect-[1600/1067] w-full items-center justify-center overflow-hidden rounded-2xl bg-stimulus p-2">
        {images ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={images[oven]} alt={`Oven ${position + 1}`} className="size-full object-contain" />
        ) : (
          <span className="text-sm text-muted">Loading…</span>
        )}
      </div>

      {studyConfig.attributes.map((attr) => (
        <RatingScale
          key={`${oven}-${attr}`}
          name={`${oven}-${attr}`}
          question={`How ${attr} does this oven look?`}
          low="Not at all"
          high="Very"
          min={min}
          max={max}
          value={ratings[oven][attr]}
          onChange={(v) => rate(attr, v)}
        />
      ))}

      <Button disabled={!complete} onClick={handleNext}>
        {position < order.length - 1 ? "Next oven" : "Continue"}
      </Button>
    </div>
  );
}