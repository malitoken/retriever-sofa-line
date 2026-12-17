// Deny Everything: The Golden Retriever Sofa Cushion Contest (make.fun)
// NOTE: this bounty is an IMAGE entry, not a one-liner — the kit's gate
// checks /output/entry.png is a whole PNG/JPEG, at most 1 MiB, 1024x1024.
// The gag: the cushion has well and truly exploded — burst seam, springs
// sprung, white fluff drifting everywhere, a puff of it worn like a wig —
// and the golden retriever sits dead centre on the wreckage, chin up, eyes
// serenely closed, one paw raised in a tiny "who, me?" shrug. The denial
// is funnier because he has chosen the exact scene of the crime as his
// throne. Drawn procedurally (no deps, no network) at 2x and downsampled
// for clean editorial-cartoon edges, then encoded as PNG by hand.
import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;
const S = 2; // supersample factor
const BW = W * S;
const BH = H * S;
const buf = new Uint8Array(BW * BH * 3);

type RGB = [number, number, number];
const INK: RGB = [43, 33, 24];
const WALL: RGB = [246, 205, 116];
const WALL_D: RGB = [238, 188, 92];
const FLOOR: RGB = [150, 96, 58];
const FLOOR_D: RGB = [128, 79, 46];
const RUG: RGB = [178, 62, 58];
const RUG_D: RGB = [150, 48, 46];
const SOFA: RGB = [23, 118, 128];
const SOFA_D: RGB = [16, 92, 102];
const SOFA_L: RGB = [38, 142, 152];
const CUSHION: RGB = [232, 106, 74];
const CUSHION_D: RGB = [198, 82, 54];
const FLUFF: RGB = [255, 252, 244];
const FLUFF_S: RGB = [226, 220, 202];
const GOLD: RGB = [233, 161, 59];
const GOLD_D: RGB = [196, 124, 38];
const GOLD_L: RGB = [248, 196, 106];
const CREAM: RGB = [252, 231, 188];
const PINK: RGB = [240, 128, 140];
const NOSE: RGB = [52, 36, 30];

function setPx(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= BW || y >= BH) return;
  const i = (y * BW + x) * 3;
  buf[i] = c[0];
  buf[i + 1] = c[1];
  buf[i + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.round(x * S), y0 = Math.round(y * S);
  const x1 = Math.round((x + w) * S), y1 = Math.round((y + h) * S);
  for (let yy = y0; yy < y1; yy++)
    for (let xx = x0; xx < x1; xx++) setPx(xx, yy, c);
}

function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, rot = 0): void {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const ext = Math.max(rx, ry) + 2;
  const x0 = Math.floor((cx - ext) * S), x1 = Math.ceil((cx + ext) * S);
  const y0 = Math.floor((cy - ext) * S), y1 = Math.ceil((cy + ext) * S);
  for (let yy = y0; yy <= y1; yy++) {
    for (let xx = x0; xx <= x1; xx++) {
      const dx = xx / S - cx, dy = yy / S - cy;
      const u = (dx * cos + dy * sin) / rx;
      const v = (-dx * sin + dy * cos) / ry;
      if (u * u + v * v <= 1) setPx(xx, yy, c);
    }
  }
}

function circle(cx: number, cy: number, r: number, c: RGB): void {
  ellipse(cx, cy, r, r, c);
}

// outlined ellipse: ink silhouette first, fill inset by the stroke width
function oEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB, lw = 7, rot = 0): void {
  ellipse(cx, cy, rx, ry, INK, rot);
  ellipse(cx, cy, rx - lw, ry - lw, c, rot);
}

function roundRect(x: number, y: number, w: number, h: number, r: number, c: RGB): void {
  rect(x + r, y, w - 2 * r, h, c);
  rect(x, y + r, w, h - 2 * r, c);
  circle(x + r, y + r, r, c);
  circle(x + w - r, y + r, r, c);
  circle(x + r, y + h - r, r, c);
  circle(x + w - r, y + h - r, r, c);
}

function oRoundRect(x: number, y: number, w: number, h: number, r: number, c: RGB, lw = 7): void {
  roundRect(x, y, w, h, r, INK);
  roundRect(x + lw, y + lw, w - 2 * lw, h - 2 * lw, Math.max(4, r - lw), c);
}

function polygon(points: Array<[number, number]>, c: RGB): void {
  let minY = Infinity, maxY = -Infinity;
  for (const p of points) {
    minY = Math.min(minY, p[1]);
    maxY = Math.max(maxY, p[1]);
  }
  for (let yy = Math.floor(minY * S); yy <= Math.ceil(maxY * S); yy++) {
    const y = yy / S;
    const xs: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) {
        xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let xx = Math.round(xs[i] * S); xx <= Math.round(xs[i + 1] * S); xx++) {
        setPx(xx, yy, c);
      }
    }
  }
}

function line(x1: number, y1: number, x2: number, y2: number, w: number, c: RGB): void {
  const steps = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * S));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    circle(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, w / 2, c);
  }
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number, w: number, c: RGB): void {
  const steps = Math.max(8, Math.ceil(Math.abs(a1 - a0) * r * S));
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, w / 2, c);
  }
}

// a cloud of fluff: overlapping white puffs with a soft shadow rim
function fluff(cx: number, cy: number, scale: number, seed: number): void {
  const puffs: Array<[number, number, number]> = [
    [0, 0, 34], [-30, 8, 24], [30, 8, 25], [-14, -16, 22],
    [16, -14, 21], [0, 14, 26], [-42, 16, 16], [44, 16, 17],
  ];
  for (const [dx, dy, r] of puffs) {
    circle(cx + dx * scale, cy + (dy + 5) * scale, r * scale, FLUFF_S);
  }
  for (let i = 0; i < puffs.length; i++) {
    const [dx, dy, r] = puffs[(i + seed) % puffs.length];
    circle(cx + dx * scale, cy + dy * scale, r * scale, FLUFF);
  }
}

// ---------- room ----------
rect(0, 0, W, 712, WALL);
rect(0, 0, W, 26, WALL_D);
rect(0, 712, W, H - 712, FLOOR);
for (let i = 0; i < 6; i++) rect(0, 748 + i * 48, W, 5, FLOOR_D);
rect(0, 700, W, 14, WALL_D);
// picture frame, knocked crooked by the blast
polygon([[118, 96], [300, 78], [312, 238], [130, 256]], INK);
polygon([[132, 110], [288, 94], [298, 224], [142, 240]], [250, 240, 214]);
circle(196, 152, 30, [240, 180, 60]);
polygon([[140, 238], [214, 168], [262, 238]], SOFA);
// rug
ellipse(512, 918, 430, 86, INK);
ellipse(512, 918, 418, 76, RUG);
ellipse(512, 918, 330, 54, RUG_D);
ellipse(512, 918, 322, 48, RUG);

// ---------- sofa ----------
oRoundRect(128, 318, 768, 372, 64, SOFA, 8); // back
roundRect(160, 348, 320, 300, 44, SOFA_L); // back cushion L
roundRect(544, 348, 320, 300, 44, SOFA_L); // back cushion R
line(512, 356, 512, 640, 6, SOFA_D);
oRoundRect(84, 498, 150, 318, 56, SOFA_D, 8); // arm L
oRoundRect(790, 498, 150, 318, 56, SOFA_D, 8); // arm R
oRoundRect(196, 636, 632, 150, 36, SOFA, 8); // seat base
rect(210, 800, 34, 66, INK); // legs
rect(780, 800, 34, 66, INK);
// surviving seat cushion, left, suspiciously intact
oRoundRect(216, 612, 252, 96, 30, CUSHION, 7);
line(238, 660, 446, 660, 5, CUSHION_D);

// ---------- the exploded cushion, centre stage ----------
// Drawn wide and tall so the wreckage reads on BOTH sides of the dog:
// he sits in the middle of it, not in front of it.
polygon(
  [[330, 756], [372, 636], [438, 700], [500, 620], [566, 694], [632, 618],
   [694, 698], [756, 640], [800, 756], [700, 796], [430, 796]],
  INK,
);
polygon(
  [[348, 748], [386, 656], [440, 712], [500, 642], [564, 706], [630, 640],
   [690, 710], [748, 660], [782, 748], [692, 780], [440, 780]],
  CUSHION,
);
// burst seam: torn fabric flaps + zigzag stitching ripped open
polygon([[380, 730], [436, 656], [456, 736]], CUSHION_D);
polygon([[664, 736], [716, 658], [736, 740]], CUSHION_D);
for (let i = 0; i < 12; i++) {
  line(372 + i * 34, 758, 389 + i * 34, 732, 5, FLUFF);
  line(389 + i * 34, 732, 406 + i * 34, 758, 5, FLUFF);
}
// sprung springs escaping the wreck, clear of the dog's silhouette
for (const sx of [404, 716]) {
  for (let i = 0; i < 4; i++) {
    arc(sx, 660 - i * 27, 21, Math.PI * 0.05, Math.PI * 1.05, 7, [110, 110, 120]);
    arc(sx, 646 - i * 27, 21, Math.PI * 1.05, Math.PI * 2.05, 7, [150, 150, 158]);
  }
}
// the great fluff mound he has enthroned himself upon, spilling sideways
fluff(512, 742, 2.0, 0);
fluff(356, 758, 1.35, 2);
fluff(672, 760, 1.4, 4);
fluff(452, 790, 1.1, 6);
fluff(584, 792, 1.1, 1);

// ---------- the defendant ----------
// tail, curled round with fluff stuck to it
arc(672, 724, 74, -0.4, 2.2, 44, INK);
arc(672, 724, 74, -0.4, 2.2, 32, GOLD);
fluff(724, 664, 0.55, 1);
// haunches
oEllipse(418, 696, 74, 96, GOLD, 8, 0.35);
oEllipse(606, 696, 74, 96, GOLD, 8, -0.35);
// body, chest out, proud — kept narrower than the wreckage behind him
oEllipse(512, 606, 122, 158, GOLD, 8);
ellipse(512, 642, 74, 114, CREAM);
// front legs planted straight, like a statue of innocence
oRoundRect(438, 668, 52, 128, 24, GOLD_L, 7);
oRoundRect(534, 668, 52, 128, 24, GOLD_L, 7);
oEllipse(458, 800, 48, 26, GOLD_L, 7);
oEllipse(566, 800, 48, 26, GOLD_L, 7);
line(444, 792, 444, 810, 5, GOLD_D);
line(472, 792, 472, 810, 5, GOLD_D);
line(552, 792, 552, 810, 5, GOLD_D);
line(580, 792, 580, 810, 5, GOLD_D);
// one paw raised in a tiny shrug of denial
line(616, 560, 700, 492, 56, INK);
line(616, 560, 700, 492, 42, GOLD);
oEllipse(712, 478, 42, 36, GOLD_L, 7, -0.5);
line(694, 462, 688, 442, 6, GOLD_D);
line(716, 458, 714, 436, 6, GOLD_D);
line(736, 466, 742, 446, 6, GOLD_D);
// ears: long, floppy, unbothered
oEllipse(392, 384, 56, 118, GOLD_D, 8, 0.28);
oEllipse(632, 384, 56, 118, GOLD_D, 8, -0.28);
// head held high
oEllipse(512, 368, 138, 126, GOLD_L, 8);
ellipse(512, 300, 96, 58, GOLD);
// muzzle
oEllipse(512, 442, 76, 56, CREAM, 6);
oEllipse(512, 414, 34, 24, NOSE, 4);
circle(500, 406, 8, [255, 255, 255]);
// smug closed eyes, raised brows: nothing happened, your honour
arc(448, 356, 30, Math.PI * 1.08, Math.PI * 1.92, 9, INK);
arc(576, 356, 30, Math.PI * 1.08, Math.PI * 1.92, 9, INK);
arc(448, 318, 34, Math.PI * 1.15, Math.PI * 1.75, 8, GOLD_D);
arc(576, 318, 34, Math.PI * 1.25, Math.PI * 1.85, 8, GOLD_D);
// the smallest self-satisfied smirk, tongue just peeking out
arc(512, 448, 40, Math.PI * 0.18, Math.PI * 0.82, 8, INK);
oEllipse(548, 486, 20, 26, PINK, 5, 0.3);
// blush of pure innocence
ellipse(404, 424, 26, 15, [246, 170, 130]);
ellipse(620, 424, 26, 15, [246, 170, 130]);
// fluff worn as a wig, and one puff balanced on the nose
fluff(512, 238, 1.05, 3);
fluff(512, 392, 0.34, 5);

// ---------- torn cushion flaps in the foreground ----------
// The burst fabric has to read at a glance, so the ripped coral flaps sit
// in front of the seat, either side of the defendant, seam stitching torn.
polygon([[238, 806], [262, 682], [330, 730], [392, 664], [424, 806]], INK);
polygon([[254, 794], [276, 700], [330, 744], [386, 686], [408, 794]], CUSHION);
polygon([[600, 806], [640, 664], [700, 732], [764, 680], [792, 806]], INK);
polygon([[618, 794], [646, 688], [700, 746], [756, 698], [776, 794]], CUSHION);
for (let i = 0; i < 5; i++) {
  line(272 + i * 30, 776, 287 + i * 30, 750, 5, FLUFF);
  line(287 + i * 30, 750, 302 + i * 30, 776, 5, FLUFF);
  line(636 + i * 30, 776, 651 + i * 30, 750, 5, FLUFF);
  line(651 + i * 30, 750, 666 + i * 30, 776, 5, FLUFF);
}
fluff(330, 700, 0.85, 3);
fluff(702, 706, 0.85, 6);

// ---------- fallout: fluff absolutely everywhere ----------
// foreground spill: stuffing cascading off the seat in front of his paws
fluff(512, 836, 1.15, 2);
fluff(372, 824, 0.95, 5);
fluff(656, 826, 0.95, 7);
fluff(196, 856, 0.9, 1);
fluff(826, 862, 0.95, 6);
fluff(330, 902, 0.7, 3);
fluff(700, 908, 0.72, 0);
fluff(150, 640, 0.6, 4); // on the left arm
fluff(874, 636, 0.62, 2); // on the right arm
fluff(268, 470, 0.5, 7); // stuck to the back cushion
fluff(770, 430, 0.45, 5);
fluff(120, 300, 0.42, 0); // still drifting
fluff(906, 268, 0.48, 3);
fluff(838, 140, 0.4, 1);
fluff(404, 128, 0.36, 6);
// loose single puffs mid-air
for (const [x, y, r] of [
  [238, 196, 15], [664, 168, 13], [768, 330, 16], [188, 420, 12],
  [884, 492, 14], [308, 560, 11], [724, 560, 12], [560, 96, 12],
] as Array<[number, number, number]>) {
  circle(x, y + 4, r, FLUFF_S);
  circle(x, y, r, FLUFF);
}

// ---------- downsample 2x -> 1024x1024 ----------
const img = new Uint8Array(W * H * 3);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    for (let ch = 0; ch < 3; ch++) {
      let sum = 0;
      for (let dy = 0; dy < S; dy++)
        for (let dx = 0; dx < S; dx++)
          sum += buf[((y * S + dy) * BW + (x * S + dx)) * 3 + ch];
      img[(y * W + x) * 3 + ch] = Math.round(sum / (S * S));
    }
  }
}

// ---------- hand-rolled PNG encoder ----------
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}
const ihdr = new Uint8Array(13);
{
  const view = new DataView(ihdr.buffer);
  view.setUint32(0, W);
  view.setUint32(4, H);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
}
const raw = new Uint8Array(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0; // filter: none
  raw.set(img.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const pngParts = [
  new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", new Uint8Array(0)),
];
const png = new Uint8Array(pngParts.reduce((n, p) => n + p.length, 0));
{
  let off = 0;
  for (const p of pngParts) {
    png.set(p, off);
    off += p.length;
  }
}
if (png.length > 1024 * 1024) {
  throw new Error(`entry.png is ${png.length} bytes, gate limit is 1 MiB`);
}
// shape guard: refuse to write anything that is not a signed PNG whose
// IHDR really says 1024x1024, so a future edit cannot silently break the gate
const signature = [137, 80, 78, 71, 13, 10, 26, 10];
if (!signature.every((b, i) => png[i] === b)) {
  throw new Error("encoded output is missing the PNG signature");
}
{
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  if (view.getUint32(16) !== W || view.getUint32(20) !== H) {
    throw new Error("IHDR dimensions do not match the 1024x1024 gate");
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.png");
writeFileSync(outPath, png);
chmodSync(outPath, 0o644);
console.log(`entry.png written: ${W}x${H}, ${png.length} bytes (gate: 1024x1024, at most 1048576 bytes)`);
