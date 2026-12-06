"use client";

import { useStudy } from "@/lib/store";
import { studyConfig } from "@/config/study.config";

export default function DoneStep() {
  const sessionId = useStudy((s) => s.sessionId) ?? "";
  const code = sessionId.slice(0, 8).toUpperCase();

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Thank you!</h1>
      <p className="text-sm text-muted">
        That was the whole study. Your answers help test whether online studies can work
        on any screen.
      </p>
      <div className="rounded-2xl border border-line bg-card p-4">
        <p className="text-xs text-muted">Your code</p>
        <p className="font-mono text-2xl tracking-widest">{code}</p>
      </div>
      <p className="text-sm text-muted">
        If you want your answers deleted later, email this code to{" "}
        {studyConfig.consent.contactEmail}. You can close this page now.
      </p>
    </div>
  );
}