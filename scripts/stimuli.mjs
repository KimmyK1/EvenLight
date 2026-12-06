// Prepares the oven stimuli: same size, sRGB, plus the catch images.
// Run with: npm run stimuli
import sharp from "sharp";
import path from "node:path";

const SRC = "stimuli-src";
const OUT = "public/stimuli";
const LONG_SIDE = 1600;
const QUALITY = 90;

// Pixel coordinates in the 1600 px output. Fill in after the first run.
const OVEN = { left: 459, top: 190, width: 676, height: 695 };        // the whole oven
const OVEN_WINDOW = { left: 542, top: 411, width: 509, height: 377 }; // the glass window only

const CATCH_GAINS = [1.10, 1.0, 0.90]; // R, G, B: about 6% warmer inside the window
const FEATHER = 12; // px: soft edge so the change has no visible seam
const COMPOSITE_EVENING = true; // evening-x = evening-a room + day-x oven

const SETS = ["day", "evening"];
const OVENS = ["a", "b", "c"];

async function loadRaw(name) {
  return sharp(path.join(SRC, `${name}.jpg`))
    .rotate()
    .resize({ width: LONG_SIDE, height: LONG_SIDE, fit: "inside", withoutEnlargement: true })
    .toColourspace("srgb")
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
}

async function save({ data, info }, name) {
  await sharp(data, { raw: info })
    .withIccProfile("srgb")
    .jpeg({ quality: QUALITY, mozjpeg: true })
    .toFile(path.join(OUT, `${name}.jpg`));
}

function warmWindow({ data, info }) {
  const out = Buffer.from(data);
  const { width, channels } = info;
  const r = OVEN_WINDOW;
  for (let y = r.top; y < r.top + r.height; y++) {
    for (let x = r.left; x < r.left + r.width; x++) {
      const edge = Math.min(x - r.left, r.left + r.width - 1 - x, y - r.top, r.top + r.height - 1 - y);
      const w = Math.min(1, edge / FEATHER);
      const i = (y * width + x) * channels;
      for (let c = 0; c < 3; c++) {
        out[i + c] = Math.min(255, Math.round(data[i + c] * (1 + (CATCH_GAINS[c] - 1) * w)));
      }
    }
  }
  return { data: out, info };
}

function pasteRegion(base, source, r) {
  const out = Buffer.from(base.data);
  const { width, channels } = base.info;
  for (let y = r.top; y < r.top + r.height; y++) {
    for (let x = r.left; x < r.left + r.width; x++) {
      const edge = Math.min(x - r.left, r.left + r.width - 1 - x, y - r.top, r.top + r.height - 1 - y);
      const w = Math.min(1, edge / FEATHER);
      const i = (y * width + x) * channels;
      for (let c = 0; c < 3; c++) {
        out[i + c] = Math.round(base.data[i + c] * (1 - w) + source.data[i + c] * w);
      }
    }
  }
  return { data: out, info: base.info };
}

async function decode(name) {
  return sharp(path.join(OUT, `${name}.jpg`)).raw().toBuffer({ resolveWithObject: true });
}

function inside(x, y, r) {
  return x >= r.left && x < r.left + r.width && y >= r.top && y < r.top + r.height;
}

// Mean absolute difference (0 to 255), inside or outside a region.
async function diff(nameA, nameB, region, where) {
  const a = await decode(nameA);
  const b = await decode(nameB);
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) return "DIFFERENT SIZES";
  const { width, height, channels } = a.info;
  let sum = 0;
  let count = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (inside(x, y, region) !== (where === "inside")) continue;
      const i = (y * width + x) * channels;
      for (let c = 0; c < 3; c++) sum += Math.abs(a.data[i + c] - b.data[i + c]);
      count += 3;
    }
  }
  return (sum / count).toFixed(2);
}

console.log("1. Building stimuli\n");
const dayRaw = {};
for (const set of SETS) {
  for (const oven of OVENS) {
    const name = `${set}-${oven}`;
    let raw = await loadRaw(name);

    if (set === "day") dayRaw[oven] = raw;
    if (set === "evening" && COMPOSITE_EVENING && OVEN) {
      const room = await loadRaw("evening-a");
      raw = pasteRegion(room, dayRaw[oven], OVEN);
    }

    await save(raw, name);
    console.log(`${name}.jpg  ${raw.info.width} x ${raw.info.height}`);
    if (oven === "a" && OVEN_WINDOW) {
      await save(warmWindow(raw), `${set}-a-catch`);
      console.log(`${set}-a-catch.jpg  (window warmed)`);
    }
  }
}

if (!OVEN || !OVEN_WINDOW) {
  console.log("\nOVEN and OVEN_WINDOW are not set yet. Measure them and run again.");
  process.exit(0);
}

console.log("\n2. Oven identical between day and evening? (want below 2)\n");
for (const oven of OVENS) {
  console.log(`oven ${oven}: ${await diff(`day-${oven}`, `evening-${oven}`, OVEN, "inside")}`);
}

console.log("\n3. Kitchen identical between the three ovens? (want small, below about 5)\n");
for (const set of SETS) {
  console.log(`${set} a vs b: ${await diff(`${set}-a`, `${set}-b`, OVEN, "outside")}`);
  console.log(`${set} a vs c: ${await diff(`${set}-a`, `${set}-c`, OVEN, "outside")}`);
}

console.log("\n4. Catch images: the window should differ, the rest should not\n");
for (const set of SETS) {
  const win = await diff(`${set}-a`, `${set}-a-catch`, OVEN_WINDOW, "inside");
  const rest = await diff(`${set}-a`, `${set}-a-catch`, OVEN_WINDOW, "outside");
  console.log(`${set}: window ${win}, rest ${rest}`);
}