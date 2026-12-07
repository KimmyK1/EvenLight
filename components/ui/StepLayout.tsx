import type { ReactNode } from "react";

type Props = {
  title: ReactNode;
  description?: ReactNode;
  /** Small line above the title, for example "Round 1 of 2". */
  meta?: ReactNode;
  /** Small illustration above the title. */
  icon?: ReactNode;
  /** Centre the header and content, for short closing screens. */
  centered?: boolean;
  children?: ReactNode;
  /** The button area. Rendered in a bar that stays visible at the bottom of the screen. */
  actions?: ReactNode;
};

// Spacing scale used by every step:
//   gap between sections: 5 (mobile) / 8 (md and up)
//   gap inside a section: 2 (title and text) / 3 (controls)
export default function StepLayout({
  title,
  description,
  meta,
  icon,
  centered = false,
  children,
  actions,
}: Props) {
  return (
    <section className="flex flex-1 flex-col">
      <div
        className={`flex flex-1 flex-col gap-5 pb-5 md:flex-none md:gap-8 md:pb-8 ${
          centered ? "items-center text-center" : ""
        }`}
      >
        <header className={`space-y-2 ${centered ? "flex flex-col items-center" : ""}`}>
          {icon && <div className="mb-2">{icon}</div>}
          {meta && <p className="text-[13px] tracking-[0.02em] text-muted">{meta}</p>}
          <h1 className="font-display text-[31px] leading-[1.15] font-medium md:text-4xl md:leading-[1.15]">
            {title}
          </h1>
          {description && <div className="space-y-3 text-muted">{description}</div>}
        </header>
        {children}
      </div>

      {actions && (
        <div className="sticky bottom-0 z-10 -mx-6 border-t border-line bg-bg px-6 pt-3 md:mx-0 md:px-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pt-4 md:pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="flex gap-3 *:flex-1">{actions}</div>
        </div>
      )}
    </section>
  );
}
