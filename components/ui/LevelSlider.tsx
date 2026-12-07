"use client";

import type { CSSProperties } from "react";
import { Flame, Moon, Snowflake, Sun } from "./icons";

type Props = {
  value: number;
  min: number;
  max: number;
  /** Resolution of the slider track. */
  step?: number;
  /** Change per press of the minus and plus buttons. Defaults to `step`. */
  buttonStep?: number;
  label: string;
  /**
   * Icons at the ends, matching what each end does.
   * "level": moon left, sun right (higher value = lighter).
   * "levelInverted": sun left, moon right (higher value = darker).
   * "tint": snowflake left (bluer), flame right (warmer).
   */
  variant?: "level" | "levelInverted" | "tint";
  onChange: (value: number) => void;
};

const ICONS = {
  level: [Moon, Sun],
  levelInverted: [Sun, Moon],
  tint: [Snowflake, Flame],
} as const;

export default function LevelSlider({
  value,
  min,
  max,
  step = 1,
  buttonStep = step,
  label,
  variant = "level",
  onChange,
}: Props) {
  // Snap to the slider grid (counted from min, like the range input does) and stay in range.
  const snap = (v: number) => {
    const snapped = min + Math.round((v - min) / step) * step;
    return Number(Math.min(max, Math.max(min, snapped)).toFixed(6));
  };

  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const [LowIcon, HighIcon] = ICONS[variant];

  const btn =
    "flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

  return (
    <div className="flex w-full items-center gap-1 rounded-card border border-line bg-card px-1.5 py-1">
      <button
        type="button"
        aria-label={`${label}: decrease`}
        className={btn}
        onClick={() => onChange(snap(value - buttonStep))}
      >
        <LowIcon className="text-muted" />
      </button>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": `${fill}%` } as CSSProperties}
        className="range min-w-0 flex-1 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      />
      <button
        type="button"
        aria-label={`${label}: increase`}
        className={btn}
        onClick={() => onChange(snap(value + buttonStep))}
      >
        <HighIcon className="text-muted" />
      </button>
    </div>
  );
}
