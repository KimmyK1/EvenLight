"use client";

type Props = {
  value: number;
  min: number;
  max: number;
  /** Resolution of the slider track. */
  step?: number;
  /** Change per press of the minus and plus buttons. Defaults to `step`. */
  buttonStep?: number;
  label: string;
  onChange: (value: number) => void;
};

export default function LevelSlider({
  value,
  min,
  max,
  step = 1,
  buttonStep = step,
  label,
  onChange,
}: Props) {
  // Snap to the slider grid (counted from min, like the range input does) and stay in range.
  const snap = (v: number) => {
    const snapped = min + Math.round((v - min) / step) * step;
    return Number(Math.min(max, Math.max(min, snapped)).toFixed(6));
  };

  const btn =
    "flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-xl leading-none transition hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <div className="flex w-full items-center gap-3">
      <button
        type="button"
        aria-label={`${label}: decrease`}
        className={btn}
        onClick={() => onChange(snap(value - buttonStep))}
      >
        −
      </button>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 min-w-0 flex-1 cursor-pointer accent-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <button
        type="button"
        aria-label={`${label}: increase`}
        className={btn}
        onClick={() => onChange(snap(value + buttonStep))}
      >
        +
      </button>
    </div>
  );
}