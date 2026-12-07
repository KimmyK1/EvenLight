"use client";

type Props = {
  name: string;
  question: string;
  low: string;
  high: string;
  min: number;
  max: number;
  value?: number;
  onChange: (value: number) => void;
};

export default function RatingScale({ name, question, low, high, min, max, value, onChange }: Props) {
  const points = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <fieldset>
      <legend className="mb-3 font-semibold text-ink">{question}</legend>
      {/* Each label fills its whole column, so the tap area is wider than the visible box. */}
      <div className="-mx-[3px] grid" style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}>
        {points.map((p) => {
          const selected = value === p;
          return (
            <label key={p} className="group flex h-11 cursor-pointer px-[3px]">
              <input
                type="radio"
                name={name}
                value={p}
                checked={selected}
                onChange={() => onChange(p)}
                className="sr-only"
              />
              <span
                className={`flex flex-1 items-center justify-center rounded-xl border transition group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-ink ${
                  selected
                    ? "border-ink bg-ink font-semibold text-bg"
                    : "border-line bg-card text-ink group-hover:border-muted"
                }`}
              >
                {p}
              </span>
            </label>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted" aria-hidden="true">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </fieldset>
  );
}
