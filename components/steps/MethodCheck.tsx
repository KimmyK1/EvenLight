"use client";

import { useEffect, useRef, useState } from "react";
import { useStudy } from "@/lib/store";
import { useBlockImages } from "@/lib/useBlockImages";
import { seededShuffle } from "@/lib/randomize";
import { now } from "@/lib/time";
import type { StimulusName } from "@/lib/stimuli";
import type { BlockIndex } from "@/lib/types";
import Button from "@/components/ui/Button";
import type { StepProps } from "./index";

type Pair = {
  id: string;
  kind: "identical" | "catch";
  left: StimulusName;
  right: StimulusName;
};

type Trial = { pair: string; kind: Pair["kind"]; answer: "same" | "different"; rtMs: number };

const PAIRS: Pair[] = [
  { id: "b-b", kind: "identical", left: "b", right: "b" },
  { id: "c-c", kind: "identical", left: "c", right: "c" },
  { id: "a-catch", kind: "catch", left: "a", right: "catch" },
];

export default function MethodCheckStep({ step }: StepProps) {
  const index = (step.block ?? 0) as BlockIndex;
  const { images } = useBlockImages(index);
  const sessionId = useStudy((s) => s.sessionId) ?? "";
  const saveAnswer = useStudy((s) => s.saveAnswer);
  const next = useStudy((s) => s.next);

  const [pairs] = useState<Pair[]>(() =>
    seededShuffle(PAIRS, `${sessionId}-pairs-${index}`).map((p) => {
      // Randomly swap sides of the catch pair.
      const swap = seededShuffle([0, 1], `${sessionId}-side-${index}-${p.id}`)[0] === 1;
      return swap ? { ...p, left: p.right, right: p.left } : p;
    })
  );
  const [position, setPosition] = useState(0);
  const trials = useRef<Trial[]>([]);
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = now();
  }, [position, images]);

  const pair = pairs[position];

  function answer(value: Trial["answer"]) {
    trials.current.push({
      pair: pair.id,
      kind: pair.kind,
      answer: value,
      rtMs: Math.round(now() - startedAt.current),
    });
    if (position < pairs.length - 1) {
      setPosition((p) => p + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    saveAnswer(`methodCheck${index}`, { trials: trials.current });
    next();
  }

  const frame =
    "flex aspect-[1600/1067] w-full items-center justify-center overflow-hidden rounded-2xl bg-stimulus p-2";

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl">Spot the difference</h1>
        <p className="text-sm text-muted">
          Look closely. Are these two pictures exactly the same? Some pairs are identical and
          some are not.
        </p>
        <p className="text-xs text-muted">
          Pair {position + 1} of {pairs.length}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {[pair.left, pair.right].map((name, i) => (
          <figure key={`${position}-${i}`} className="space-y-1">
            <figcaption className="text-xs text-muted">Picture {i + 1}</figcaption>
            <div className={frame}>
              {images ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={images[name]} alt={`Picture ${i + 1}`} className="size-full object-contain" />
              ) : (
                <span className="text-sm text-muted">Loading…</span>
              )}
            </div>
          </figure>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button disabled={!images} onClick={() => answer("same")}>
          The same
        </Button>
        <Button disabled={!images} onClick={() => answer("different")}>
          Different
        </Button>
      </div>
    </div>
  );
}