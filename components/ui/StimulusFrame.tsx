import type { CSSProperties, ReactNode } from "react";

type Props = {
  children?: ReactNode;
  /** "photo" for the oven images (1600 x 1067), "square" for calibration patterns. */
  shape?: "photo" | "square";
  /** Photo only: allow a taller panel from md up, for a single picture on its own. */
  large?: boolean;
  className?: string;
  style?: CSSProperties;
};

// Centred panel with a fixed aspect ratio. On small screens the height is capped so the
// panel and its controls fit together; the width shrinks with it to keep the ratio.
const SHAPES = {
  photo:
    "aspect-[1600/1067] max-h-[38dvh] max-w-[57dvh] md:max-h-[60dvh] md:max-w-[90dvh]",
  photoLarge:
    "aspect-[1600/1067] max-h-[38dvh] max-w-[57dvh] md:max-h-[70dvh] md:max-w-[105dvh]",
  square:
    "aspect-square max-h-[38dvh] max-w-[min(38dvh,24rem)] md:max-h-[40dvh] md:max-w-[min(40dvh,24rem)]",
};

export default function StimulusFrame({
  children,
  shape = "photo",
  large = false,
  className = "",
  style,
}: Props) {
  const size = shape === "photo" && large ? SHAPES.photoLarge : SHAPES[shape];
  return (
    <div
      className={`mx-auto flex w-full items-center justify-center overflow-hidden rounded-card ${size} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}
