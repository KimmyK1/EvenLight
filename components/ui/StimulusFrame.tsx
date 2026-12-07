import type { CSSProperties, ReactNode } from "react";

type Props = {
  children?: ReactNode;
  shape?: "photo" | "square";
  large?: boolean;
  className?: string;
  style?: CSSProperties;
};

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
