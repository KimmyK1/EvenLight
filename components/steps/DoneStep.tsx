"use client";

import { useEffect, useRef, useState } from "react";
import { useStudy } from "@/lib/store";
import { submitAnswers } from "@/lib/api";
import { studyConfig } from "@/config/study.config";
import Button from "@/components/ui/Button";
import StepLayout from "@/components/ui/StepLayout";

type Status = "saving" | "saved" | "error";

async function send(): Promise<boolean> {
  const { sessionId, answers, markSubmitted } = useStudy.getState();
  if (!sessionId) return false;
  try {
    await submitAnswers(sessionId, { ...answers, finishedAt: new Date().toISOString() });
    markSubmitted();
    return true;
  } catch {
    return false;
  }
}

export default function DoneStep() {
  const sessionId = useStudy((s) => s.sessionId) ?? "";
  const code = sessionId.slice(0, 8).toUpperCase();
  const [status, setStatus] = useState<Status>(() =>
    useStudy.getState().submitted ? "saved" : "saving"
  );
  const started = useRef(false);

  // Send once when the screen opens (not again after a refresh if already saved).
  useEffect(() => {
    if (started.current || useStudy.getState().submitted) return;
    started.current = true;
    send().then((ok) => setStatus(ok ? "saved" : "error"));
  }, []);

  function retry() {
    setStatus("saving");
    send().then((ok) => setStatus(ok ? "saved" : "error"));
  }

  return (
    <StepLayout
      centered
      icon={
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className="size-12 text-ink"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="24" cy="24" r="20" />
          <path d="M16 24.5l5.5 5.5L32.5 18.5" />
        </svg>
      }
      title="Thank you!"
      description={
        <p role="status">
          {status === "saving" && "Saving your answers… please keep this page open."}
          {status === "saved" && "Your answers are saved. You can close this page now."}
          {status === "error" &&
            "We couldn't save your answers. Please check your internet connection and try again. Your answers are kept on this page until then."}
        </p>
      }
      actions={status === "error" ? <Button onClick={retry}>Try again</Button> : undefined}
    >
      <div className="w-full max-w-xs rounded-card border border-line bg-card px-4 py-5">
        <p className="text-[13px] tracking-[0.02em] text-muted">Your code</p>
        <p className="mt-1 font-mono text-2xl tracking-[0.3em] text-ink">{code}</p>
      </div>
      <p className="max-w-sm text-muted">
        If you want your answers deleted later, email this code to{" "}
        <span className="break-all">{studyConfig.consent.contactEmail}</span>.
      </p>
    </StepLayout>
  );
}