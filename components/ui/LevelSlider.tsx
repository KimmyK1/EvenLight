"use client";

type Props = {
  value: number;
  min: number;
  max: number;
  step?: number;
  label: string;
  onChange: (value: number) => void;
};

export default function LevelSlider({ value, min, max, step = 1, label, onChange }: Props) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step));

  const btn =
    "size-11 shrink-0 rounded-full border border-line bg-card text-xl leading-none";

  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-label="Decrease" className={btn} onClick={() => onChange(clamp(value - step))}>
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
        className="h-11 w-full accent-[var(--color-accent)]"
      />
      <button type="button" aria-label="Increase" className={btn} onClick={() => onChange(clamp(value + step))}>
        +
      </button>
    </div>
  );
}