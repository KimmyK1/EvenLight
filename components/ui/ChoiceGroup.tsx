"use client";

type Option = { value: string; label: string };

type Props = {
  legend: string;
  name: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

export default function ChoiceGroup({ legend, name, options, value, onChange }: Props) {
  return (
    <fieldset className="rounded-card border border-line bg-card p-4">
      <legend className="float-left mb-3 w-full font-semibold text-ink">{legend}</legend>
      <div className="clear-left flex flex-wrap gap-2">
        {options.map((o) => {
          const selected = value === o.value;
          return (
            <label
              key={o.value}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
                selected
                  ? "border-ink bg-ink text-bg"
                  : "border-line bg-card text-ink hover:border-muted"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={selected}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
