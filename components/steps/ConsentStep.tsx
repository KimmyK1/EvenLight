"use client";

import { useState } from "react";
import { useStudy } from "@/lib/store";
import { studyConfig } from "@/config/study.config";
import Button from "@/components/ui/Button";
import StepLayout from "@/components/ui/StepLayout";
import { startSession } from "@/lib/api";

export default function ConsentStep() {
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [website, setWebsite] = useState("");
  const start = useStudy((s) => s.start);
  const next = useStudy((s) => s.next);
  const saveAnswer = useStudy((s) => s.saveAnswer);
  const { contactEmail, deleteBy } = studyConfig.consent;

  async function handleContinue() {
    setLoading(true);
    setError(false);
    try {
      const { sessionId, group } = await startSession(website);
      start(sessionId, group); // resets the store with the new session
      saveAnswer("consent", { agreed: true, at: new Date().toISOString() });
      next();
    } catch {
      setError(true);
      setLoading(false);
    }
  }

  return (
    <StepLayout
      title="Before you start"
      description={
        <>
          <p>
            This study is part of a course project in DM2630 at KTH Royal Institute of
            Technology. It looks at how people see oven lighting on different screens.
          </p>
          <p>
            You will adjust a few test patterns on your screen, then look at pictures of
            ovens and rate them. It takes about 10 minutes.
          </p>
          <p>
            <span className="text-ink">What is collected:</span> your answers, the country
            you are in, an age range, and technical details about your screen (size,
            resolution and colour settings). No name, email or IP address is stored.
          </p>
          <p>
            <span className="text-ink">Your answers are anonymous.</span> At the end you
            get a code. If you want your answers deleted later, email the code to{" "}
            <span className="break-all">{contactEmail}</span>.
          </p>
          <p>
            Taking part is voluntary. You can stop at any time by closing the page, and if
            you stop before the end your answers are not used and are deleted. The data is
            stored on a server in the EU and deleted by {deleteBy}.
          </p>
        </>
      }
      actions={
        <Button disabled={!agreed || loading} onClick={handleContinue}>
          {loading ? "Starting…" : "Continue"}
        </Button>
      }
    >
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-[var(--color-accent)]"
        />
        <span>
          I am 18 or older, I have read the information above and I agree to take part.
        </span>
      </label>

      {/* Honeypot: hidden from people, simple bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          Something went wrong when starting the study. Please check your connection and try again.
        </p>
      )}
    </StepLayout>
  );
}