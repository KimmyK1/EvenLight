"use client";

import { useState } from "react";
import { useStudy } from "@/lib/store";
import { studyConfig } from "@/config/study.config";
import Button from "@/components/ui/Button";

export default function ConsentStep() {
  const [agreed, setAgreed] = useState(false);
  const next = useStudy((s) => s.next);
  const saveAnswer = useStudy((s) => s.saveAnswer);
  const { contactEmail, deleteBy } = studyConfig.consent;

  function handleContinue() {
    saveAnswer("consent", { agreed: true, at: new Date().toISOString() });
    next();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Before you start</h1>

      <div className="space-y-4 text-sm leading-relaxed text-muted">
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
          {contactEmail}.
        </p>
        <p>
          Taking part is voluntary. You can stop at any time by closing the page, and if
          you stop before the end your answers are not used and are deleted. The data is
          stored on a server in the EU and deleted by {deleteBy}.
        </p>
      </div>

      <label className="flex items-start gap-3 text-sm">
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

      <Button disabled={!agreed} onClick={handleContinue}>
        Continue
      </Button>
    </div>
  );
}