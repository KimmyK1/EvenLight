"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { useStudy } from "@/lib/store";
import { getBlock } from "@/lib/flow";
import { studyConfig } from "@/config/study.config";
import { seededShuffle } from "@/lib/randomize";
import { invalidateBlockImages, prepareBlockImages, type StimulusSet } from "@/lib/stimuli";
import { blockParams } from "@/lib/useBlockImages";
import { now } from "@/lib/time";
import type { BlockIndex, Group, OvenId } from "@/lib/types";
import Button from "@/components/ui/Button";
import StepLayout from "@/components/ui/StepLayout";
import StimulusFrame from "@/components/ui/StimulusFrame";
import StimulusError from "@/components/ui/StimulusError";
import type { StepProps } from "./index";

type Phase = "intro" | "loading" | "fixation" | "showing" | "choose";

export default function GutPickStep({ step }: StepProps) {
  const index = (step.block ?? 0) as BlockIndex;
  const group = useStudy((s) => s.group) as Group;
  const sessionId = useStudy((s) => s.sessionId) ?? "";
  const saveAnswer = useStudy((s) => s.saveAnswer);
  const next = useStudy((s) => s.next);
  const block = getBlock(group, index);

  const [order] = useState<OvenId[]>(() =>
    seededShuffle(studyConfig.ovens, `${sessionId}-gut-${index}`)
  );
  const [images, setImages] = useState<StimulusSet | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [current, setCurrent] = useState(0);
  const [restarted, setRestarted] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const exposures = useRef<number[]>([]);
  const shownAt = useRef(0);
  const chooseAt = useRef(0);
  const renderedWidth = useRef(0);
  const interrupted = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const run = useRef(0);
  const checked = useRef(false);

  // A refresh in the middle of this step counts as an interruption.
  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    const key = `gutPick${index}Started`;
    if (useStudy.getState().answers[key]) interrupted.current = true;
    saveAnswer(key, true);
  }, [index, saveAnswer]);

  // Short blank screen with a cross between ovens.
  useEffect(() => {
    if (phase !== "fixation") return;
    const t = setTimeout(() => setPhase("showing"), studyConfig.fixationMs);
    return () => clearTimeout(t);
  }, [phase, current]);

  // Leaving the tab during the sequence restarts it.
  useEffect(() => {
    if (phase !== "fixation" && phase !== "showing") return;
    const onVisibility = () => {
      if (!document.hidden) return;
      run.current += 1;
      if (timer.current) clearTimeout(timer.current);
      interrupted.current = true;
      exposures.current = [];
      setCurrent(0);
      setRestarted(true);
      setPhase("intro");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [phase]);

  // On unmount, stop the timer and make any pending animation frame callbacks a no-op.
  useEffect(
    () => () => {
      run.current += 1;
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  async function start() {
    setPhase("loading");
    setLoadError(false);
    let set: StimulusSet;
    try {
      set = await prepareBlockImages(block, blockParams(block, index));
    } catch {
      setLoadError(true);
      setPhase("intro");
      return;
    }
    setImages(set);
    exposures.current = [];
    setCurrent(0);
    setPhase("fixation");
  }

  function handleImageLoad(e: SyntheticEvent<HTMLImageElement>) {
    renderedWidth.current = Math.round(e.currentTarget.getBoundingClientRect().width);
    const id = run.current;

    // Wait two frames so the timer starts when the image is actually on screen.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (id !== run.current) return;
        shownAt.current = now();
        timer.current = setTimeout(() => {
          if (id !== run.current) return;
          exposures.current.push(now() - shownAt.current);
          if (current < order.length - 1) {
            setCurrent((c) => c + 1);
            setPhase("fixation");
          } else {
            chooseAt.current = now();
            setPhase("choose");
          }
        }, studyConfig.gutPickMs);
      })
    );
  }

  // A picture could not be shown: stop the sequence and offer to load the pictures again.
  // The sequence then starts over, so it is marked as interrupted like a tab switch.
  function handleImageError() {
    run.current += 1;
    if (timer.current) clearTimeout(timer.current);
    invalidateBlockImages(block);
    interrupted.current = true;
    exposures.current = [];
    setImages(null);
    setCurrent(0);
    setLoadError(true);
    setPhase("intro");
  }

  function choose(position: number) {
    saveAnswer(`gutPick${index}`, {
      order,
      choicePosition: position,
      choice: order[position],
      rtMs: Math.round(now() - chooseAt.current),
      exposuresMs: exposures.current.map((ms) => Math.round(ms)),
      renderedWidth: renderedWidth.current,
      interrupted: interrupted.current,
    });
    next();
  }

  if (phase === "intro" || phase === "loading") {
    return (
      <StepLayout
        title="First impression"
        description={
          <>
            {loadError && (
              <div className="rounded-card border border-line bg-card">
                <StimulusError />
              </div>
            )}
            {restarted && !loadError && (
              <p role="status" className="rounded-card border border-line bg-card p-4 text-ink">
                The pictures were interrupted, so they will start again from the first oven.
              </p>
            )}
            <p>
              You will see three ovens, one at a time, for {studyConfig.gutPickMs / 1000} seconds
              each. Afterwards, pick the one you liked most. Go with your gut feeling.
            </p>
          </>
        }
        actions={
          <Button onClick={start} disabled={phase === "loading"}>
            {phase === "loading" ? "Loading…" : loadError ? "Try again" : "Start"}
          </Button>
        }
      />
    );
  }

  if (phase === "choose") {
    return (
      <StepLayout
        title="Which oven did you like most?"
        description={<p>Go with your first impression.</p>}
        actions={order.map((_, position) => (
          <Button key={position} onClick={() => choose(position)}>
            Oven {position + 1}
          </Button>
        ))}
      />
    );
  }

  return (
    <StepLayout
      title="First impression"
      meta={phase === "showing" ? `Oven ${current + 1}` : "\u00a0"}
    >
      <div className="wide">
        <StimulusFrame large className="bg-stimulus p-2">
          {phase === "showing" && images ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={current}
              src={images[order[current]]}
              alt={`Oven ${current + 1}`}
              onLoad={handleImageLoad}
              onError={handleImageError}
              className="h-full w-auto max-w-full rounded-xl object-contain"
            />
          ) : (
            <span className="text-2xl text-muted" aria-hidden="true">
              +
            </span>
          )}
        </StimulusFrame>
      </div>
    </StepLayout>
  );
}