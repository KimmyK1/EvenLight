"use client";

import { useEffect, useRef, useState } from "react";
import { useStudy } from "@/lib/store";
import { useBlockImages } from "@/lib/useBlockImages";
import { seededShuffle } from "@/lib/randomize";
import { now } from "@/lib/time";
import type { StimulusName } from "@/lib/stimuli";
import type { BlockIndex } from "@/lib/types";
import Button from "@/components/ui/Button";
import StepLayout from "@/components/ui/StepLayout";
import StimulusFrame from "@/components/ui/StimulusFrame";
import StimulusError from "@/components/ui/StimulusError";
import type { StepProps } from "./index";

type Pair = {
  id: string;
  kind: "identical" | "catch";
  left: StimulusName;
  right: StimulusName;
};

type Trial = {
  pair: string;
  kind: Pair["kind"];
  answer: "same" | "different";
  rtMs: number;
  // Times the participant switched between the pictures (small screens only; 0 side by side).
  switches: number;
};

const PAIRS: Pair[] = [
  { id: "b-b", kind: "identical", left: "b", right: "b" },
  { id: "c-c", kind: "identical", left: "c", right: "c" },
  { id: "a-catch", kind: "catch", left: "a", right: "catch" },
];

export default function MethodCheckStep({ step }: StepProps) {
  const index = (step.block ?? 0) as BlockIndex;
  const { images, error, fail, retry } = useBlockImages(index);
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
  const [shown, setShown] = useState<0 | 1>(0); // small screens: which picture is visible
  const switches = useRef(0);
  const trials = useRef<Trial[]>([]);
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = now();
  }, [position, images]);

  const pair = pairs[position];
  const names = [pair.left, pair.right];

  function show(i: 0 | 1) {
    if (i === shown) return;
    switches.current += 1;
    setShown(i);
  }

  function picture(i: number) {
    if (error) return <StimulusError />;
    if (!images) return <span className="text-sm text-muted">Loading…</span>;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={images[names[i]]}
        alt={`Picture ${i + 1}`}
        onError={fail}
        className="h-full w-auto max-w-full rounded-xl object-contain"
      />
    );
  }

  function answer(value: Trial["answer"]) {
    trials.current.push({
      pair: pair.id,
      kind: pair.kind,
      answer: value,
      rtMs: Math.round(now() - startedAt.current),
      switches: switches.current,
    });
    if (position < pairs.length - 1) {
      setPosition((p) => p + 1);
      setShown(0);
      switches.current = 0;
      window.scrollTo({ top: 0 });
      return;
    }
    saveAnswer(`methodCheck${index}`, { trials: trials.current });
    next();
  }

  return (
    <StepLayout
      title="Spot the difference"
      meta={`Pair ${position + 1} of ${pairs.length}`}
      description={
        <p>
          Look closely. Are these two pictures exactly the same? Some pairs are identical and
          some are not.
        </p>
      }
      actions={
        error ? (
          <Button onClick={retry}>Try again</Button>
        ) : (
          <>
            <Button disabled={!images} onClick={() => answer("same")}>
              The same
            </Button>
            <Button disabled={!images} onClick={() => answer("different")}>
              Different
            </Button>
          </>
        )
      }
    >
      {/* Small screens: one picture at a time, with a toggle to switch between them. */}
      <div className="space-y-3 md:hidden">
        <StimulusFrame className="bg-stimulus p-2">
          {picture(shown)}
        </StimulusFrame>
        <div
          role="group"
          aria-label="Which picture to show"
          className="flex gap-1 rounded-full border border-line bg-card p-1"
        >
          {([0, 1] as const).map((i) => (
            <button
              key={i}
              type="button"
              aria-pressed={shown === i}
              onClick={() => show(i)}
              className={`min-h-11 flex-1 rounded-full px-4 font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                shown === i ? "bg-ink text-bg" : "text-ink hover:bg-bg"
              }`}
            >
              Picture {i + 1}
            </button>
          ))}
        </div>
        <p className="text-center text-[13px] text-muted">
          Switch between the pictures to compare them.
        </p>
      </div>

      {/* From md up: both pictures side by side, labels under them. */}
      <div className="wide hidden gap-4 md:grid md:grid-cols-2">
        {names.map((_, i) => (
          <figure key={`${position}-${i}`} className="flex flex-col items-center gap-3">
            <StimulusFrame className="bg-stimulus p-2">{picture(i)}</StimulusFrame>
            <figcaption className="rounded-full border border-line bg-card px-3 py-1 text-[13px] font-semibold text-ink">
              Picture {i + 1}
            </figcaption>
          </figure>
        ))}
      </div>
    </StepLayout>
  );
}