"use client";

import { FLOW } from "@/lib/flow";
import { useStudy } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { useBackGuard } from "@/lib/useBackGuard";
import { STEP_COMPONENTS } from "@/components/steps";

export default function TestPage() {
  const hydrated = useHydrated();
  const stepIndex = useStudy((s) => s.stepIndex);

  const step = FLOW[Math.min(stepIndex, FLOW.length - 1)];
  const finished = step.id === "done";
  const { blocked, dismiss } = useBackGuard(hydrated && !finished);

  if (!hydrated) return null;

  const Step = STEP_COMPONENTS[step.id];
  const progress = Math.round((stepIndex / (FLOW.length - 1)) * 100);

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 py-8">
      <div className="mb-8 h-1 w-full rounded-full bg-line">
        <div
          className="h-1 rounded-full bg-accent transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {blocked && (
        <div className="mb-6 rounded-xl border border-line bg-card p-4 text-sm">
          You can&apos;t go back in this study. Your answers so far are saved.
          <button onClick={dismiss} className="ml-3 underline">
            OK
          </button>
        </div>
      )}

      <Step key={stepIndex} step={step} />
    </main>
  );
}