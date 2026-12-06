"use client";

import { useEffect } from "react";
import { useStudy } from "@/lib/store";
import { getBlock } from "@/lib/flow";
import { paramsFor, prepareBlockImages } from "@/lib/stimuli";
import type { Group } from "@/lib/types";
import Button from "@/components/ui/Button";
import type { StepProps } from "./index";

export default function BlockIntroStep({ step }: StepProps) {
  const index = step.block ?? 0;
  const group = useStudy((s) => s.group) as Group;
  const saveAnswer = useStudy((s) => s.saveAnswer);
  const next = useStudy((s) => s.next);
  const block = getBlock(group, index);

  // Save the block setup and start preparing its images in the background.
  useEffect(() => {
    const params = paramsFor(block, useStudy.getState().answers);
    saveAnswer(`block${index}`, { ...block, params });
    prepareBlockImages(block, params).catch(() => {});
  }, [block, index, saveAnswer]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Part {index + 1} of 2</h1>
      <p className="text-sm text-muted">
        {index === 0
          ? "Now you will see three ovens in a kitchen. First you get a quick look at each one, then you rate them."
          : "Here are the same three ovens again, but the kitchen looks different. The tasks are the same as before."}
      </p>
      {process.env.NODE_ENV === "development" && (
        <p className="font-mono text-xs text-muted">
          Debug: {block.condition}, {block.imageSet}
        </p>
      )}
      <Button onClick={next}>Continue</Button>
    </div>
  );
}