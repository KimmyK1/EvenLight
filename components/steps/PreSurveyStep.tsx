"use client";

import { useState } from "react";
import { useStudy } from "@/lib/store";
import { studyConfig } from "@/config/study.config";
import { collectDeviceInfo } from "@/lib/device";
import Button from "@/components/ui/Button";
import ChoiceGroup from "@/components/ui/ChoiceGroup";
import StepLayout from "@/components/ui/StepLayout";

type Answers = {
  country: string;
  countryOther: string;
  ageBand: string;
  deviceType: string;
  roomLight: string;
  screenBrightness: string;
  autoBrightness: string;
  nightFilter: string;
};

const EMPTY: Answers = {
  country: "",
  countryOther: "",
  ageBand: "",
  deviceType: "",
  roomLight: "",
  screenBrightness: "",
  autoBrightness: "",
  nightFilter: "",
};

export default function PreSurveyStep() {
  const [a, setA] = useState<Answers>(EMPTY);
  const next = useStudy((s) => s.next);
  const saveAnswer = useStudy((s) => s.saveAnswer);
  const q = studyConfig.preSurvey;

  const set = (key: keyof Answers) => (value: string) =>
    setA((prev) => ({ ...prev, [key]: value }));

  const countryOk =
    a.country !== "" && (a.country !== "Other" || a.countryOther.trim() !== "");
  const complete =
    countryOk &&
    a.ageBand !== "" &&
    a.deviceType !== "" &&
    a.roomLight !== "" &&
    a.screenBrightness !== "" &&
    a.autoBrightness !== "" &&
    a.nightFilter !== "";

  function handleContinue() {
    const { countryOther, ...rest } = a;
    saveAnswer("preSurvey", {
      ...rest,
      country: a.country === "Other" ? countryOther.trim() : a.country,
    });
    saveAnswer("device", collectDeviceInfo());
    next();
  }

  const field = "min-h-12 w-full rounded-xl border border-line bg-card px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <StepLayout
      title="About you and your screen"
      description={<p>Please keep your screen brightness the same for the whole study.</p>}
      actions={
        <Button disabled={!complete} onClick={handleContinue}>
          Continue
        </Button>
      }
    >
      <div>
        <label htmlFor="country" className="mb-3 block font-medium">
          Which country are you in right now?
        </label>
        <select
          id="country"
          value={a.country}
          onChange={(e) => set("country")(e.target.value)}
          className={field}
        >
          <option value="" disabled>
            Choose a country
          </option>
          {q.countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {a.country === "Other" && (
          <input
            type="text"
            aria-label="Your country"
            placeholder="Type your country"
            maxLength={80}
            value={a.countryOther}
            onChange={(e) => set("countryOther")(e.target.value)}
            className={`mt-3 ${field}`}
          />
        )}
      </div>

      <ChoiceGroup legend="Your age" name="ageBand" options={q.ageBands} value={a.ageBand} onChange={set("ageBand")} />
      <ChoiceGroup legend="What are you using for this study?" name="deviceType" options={q.deviceType} value={a.deviceType} onChange={set("deviceType")} />
      <ChoiceGroup legend="How is the room you are in lit right now?" name="roomLight" options={q.roomLight} value={a.roomLight} onChange={set("roomLight")} />
      <ChoiceGroup legend="How bright is your screen set right now?" name="screenBrightness" options={q.screenBrightness} value={a.screenBrightness} onChange={set("screenBrightness")} />
      <ChoiceGroup legend="Is automatic brightness turned on?" name="autoBrightness" options={q.onOffUnsure} value={a.autoBrightness} onChange={set("autoBrightness")} />
      <ChoiceGroup
        legend="Is a warm screen filter turned on? (for example Night Shift, Night Light or Eye Comfort)"
        name="nightFilter"
        options={q.onOffUnsure}
        value={a.nightFilter}
        onChange={set("nightFilter")}
      />
    </StepLayout>
  );
}