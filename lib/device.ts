export type DeviceInfo = {
  userAgent: string;
  viewport: { width: number; height: number };
  screen: { width: number; height: number };
  devicePixelRatio: number;
  colorGamut: "rec2020" | "p3" | "srgb" | "unknown";
  hdr: boolean;
  prefersDark: boolean;
  prefersMoreContrast: boolean;
  touch: boolean;
  orientation: "portrait" | "landscape";
  loggedAt: string;
};

const mq = (query: string) => window.matchMedia(query).matches;

export function collectDeviceInfo(): DeviceInfo {
  const colorGamut = mq("(color-gamut: rec2020)")
    ? "rec2020"
    : mq("(color-gamut: p3)")
      ? "p3"
      : mq("(color-gamut: srgb)")
        ? "srgb"
        : "unknown";

  return {
    userAgent: navigator.userAgent,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    screen: { width: window.screen.width, height: window.screen.height },
    devicePixelRatio: window.devicePixelRatio,
    colorGamut,
    hdr: mq("(dynamic-range: high)"),
    prefersDark: mq("(prefers-color-scheme: dark)"),
    prefersMoreContrast: mq("(prefers-contrast: more)"),
    touch: mq("(pointer: coarse)"),
    orientation: mq("(orientation: portrait)") ? "portrait" : "landscape",
    loggedAt: new Date().toISOString(),
  };
}