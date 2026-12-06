"use client";

import { useEffect, useRef, useState } from "react";
import { useStudy } from "@/lib/store";
import { submitAnswers } from "@/lib/api";
import { studyConfig } from "@/config/study.config";
import Button from "@/components/ui/Button";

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
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Thank you!</h1>

      {status === "saving" && (
        <p className="text-sm text-muted">Saving your answers… please keep this page open.</p>
      )}
      {status === "saved" && (
        <p className="text-sm text-muted">Your answers are saved. You can close this page now.</p>
      )}
      {status === "error" && (
        <div className="space-y-3 rounded-2xl border border-line bg-card p-4">
          <p className="text-sm">
            We couldn&apos;t save your answers. Please check your internet connection and try
            again. Your answers are kept on this page until then.
          </p>
          <Button onClick={retry}>Try again</Button>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-card p-4">
        <p className="text-xs text-muted">Your code</p>
        <p className="font-mono text-2xl tracking-widest">{code}</p>
      </div>
      <p className="text-sm text-muted">
        If you want your answers deleted later, email this code to{" "}
        {studyConfig.consent.contactEmail}.
      </p>
    </div>
  );
}