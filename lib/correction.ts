import { studyConfig } from "@/config/study.config";

export type CalibrationInput = {
  dark: number;  // 0 to 1
  light: number; // 0 to 1
  tint: number;  // semi-randomized so its not clamped at the same all the time
};

export type CorrectionParams = {
  gammaShadow: number;
  gammaHighlight: number;
  tintShift: number;
  gains: [number, number, number];
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const MIN_LEVEL = 1 / 255; // avoids ln(0)

function gammaFor(value: number, reference: number): number {
  const { gammaMin, gammaMax } = studyConfig.limits;
  const g =
    Math.log(Math.max(value, MIN_LEVEL)) / Math.log(Math.max(reference, MIN_LEVEL));
  return clamp(g, gammaMin, gammaMax);
}

export function computeCorrection(input: CalibrationInput): CorrectionParams {
  const ref = studyConfig.reference;
  const { tintMax } = studyConfig.limits;

  const gammaShadow = gammaFor(input.dark, ref.darkThreshold);
  const gammaHighlight = gammaFor(input.light, ref.lightGap);
  const tintShift = clamp(input.tint - ref.tint, -tintMax, tintMax);

  // Same direction as the tint screen: negative = bluer, positive = warmer.
  const r = 1 + tintShift;
  const b = 1 - tintShift;
  const luminance = 0.2126 * r + 0.7152 * 1 + 0.0722 * b;
  const gains: [number, number, number] = [r / luminance, 1 / luminance, b / luminance];

  return { gammaShadow, gammaHighlight, tintShift, gains };
}

export function buildLuts(p: CorrectionParams): Uint8ClampedArray[] {
  return p.gains.map((gain) => {
    const lut = new Uint8ClampedArray(256);
    for (let i = 0; i < 256; i++) {
      const x = i / 255;
      const shadow = Math.pow(x, p.gammaShadow);
      const tone = 1 - Math.pow(1 - shadow, p.gammaHighlight);
      lut[i] = Math.round(tone * gain * 255);
    }
    return lut;
  });
}

export async function correctImage(src: string, p: CorrectionParams): Promise<string> {
  const img = new Image();
  img.src = src;
  await img.decode();

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;

  const ctx = canvas.getContext("2d", { colorSpace: "srgb", willReadFrequently: true });
  if (!ctx) throw new Error("Canvas not supported");

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const [lr, lg, lb] = buildLuts(p);

  for (let i = 0; i < data.length; i += 4) {
    data[i] = lr[data[i]];
    data[i + 1] = lg[data[i + 1]];
    data[i + 2] = lb[data[i + 2]];
  }
  ctx.putImageData(imageData, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  );
  return URL.createObjectURL(blob);
}