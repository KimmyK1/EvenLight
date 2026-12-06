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
    <fieldset className="space-y-2">
      <legend className="mb-2 font-medium">{question}</legend>
      <div className="flex justify-between gap-1">
        {points.map((p) => {
          const selected = value === p;
          return (
            <label
              key={p}
              className={`flex size-10 cursor-pointer items-center justify-center rounded-full border text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                selected ? "border-accent bg-accent text-bg" : "border-line bg-card"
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
      <div className="flex justify-between text-xs text-muted">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </fieldset>
  );
}