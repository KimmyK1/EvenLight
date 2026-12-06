"use client";

import { getBlock } from "@/lib/flow";
import { useStudy } from "@/lib/store";
import type { StepProps } from ".";

export default function PlaceholderStep({ step }: StepProps) {
  const group = useStudy((s) => s.group);
  const next = useStudy((s) => s.next);
  const block =
    step.block !== undefined && group ? getBlock(group, step.block) : null;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{step.id}</h1>
      {block && (
        <p className="text-muted">
          Block {(step.block ?? 0) + 1}: {block.condition}, {block.imageSet} (debug only)
        </p>
      )}
      <button
        onClick={next}
        className="rounded-full bg-accent px-6 py-3 font-medium text-bg"
      >
        Continue
      </button>
    </div>
  );
}