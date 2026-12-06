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
      <legend className="mb-3 font-medium">{question}</legend>
      <div className="flex justify-between gap-1">
        {points.map((p) => {
          const selected = value === p;
          return (
            <label
              key={p}
              className={`flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border text-sm transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                selected ? "border-accent bg-accent text-bg" : "border-line bg-card hover:border-muted"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={p}
                checked={selected}
                onChange={() => onChange(p)}
                className="sr-only"
              />
              {p}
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