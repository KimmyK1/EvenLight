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
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] md:pt-10">
      <div
        role="progressbar"
        aria-label="Study progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="mb-5 h-1 w-full shrink-0 rounded-full bg-line md:mb-8"
      >
        <div
          className="h-1 rounded-full bg-accent transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {blocked && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-line bg-card py-1 pr-1 pl-4 text-sm md:mb-8"
        >
          <span>You can&apos;t go back in this study. Your answers so far are saved.</span>
          <button
            type="button"
            onClick={dismiss}
            className="min-h-11 shrink-0 rounded-lg px-3 underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            OK
          </button>
        </div>
      )}

      <Step key={stepIndex} step={step} />
    </main>
  );
}