// Turns a photo (or drawn text) into a cloud of dots.

/** How many shapes the dots can travel between after the portrait. */
export const SHAPES = 5;

/** Floats per dot: x, y, z, size, tone, seed, scatterX, scatterY, then x, y, size for each shape. */
export const STRIDE = 8 + 3 * SHAPES;

export type Source = { canvas: HTMLCanvasElement; isPhoto: boolean };

/** Where a figure sits, in CSS pixels from the stage centre. */
type Box = { cx: number; cy: number; width: number; height: number; rows: number };

type Point = { x: number; y: number; size: number; tone: number; u: number; v: number };

/** Draws a word tightly cropped onto its own canvas. */
export async function textSource(text: string, mono = false): Promise<Source> {
  const font = mono ? '500 400px "JetBrains Mono"' : '800 400px "Bricolage Grotesque"';
  await document.fonts.load(font, text).catch(() => []);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = `${font}, sans-serif`;
  const m = ctx.measureText(text);
  const pad = 8;
  canvas.width = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + pad * 2;
  canvas.height = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + pad * 2;

  const shade = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  shade.addColorStop(0, "#ffffff");
  shade.addColorStop(1, "#888888");
  ctx.fillStyle = shade;
  ctx.font = `${font}, sans-serif`;
  ctx.fillText(text, pad + m.actualBoundingBoxLeft, pad + m.actualBoundingBoxAscent);
  return { canvas, isPhoto: false };
}

/** The photo at `url`, or the monogram if there is no photo there. */
export async function portraitSource(url: string, monogram: string): Promise<Source> {
  const image = await new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
  if (!image) return textSource(monogram);

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext("2d")!.drawImage(image, 0, 0);
  return { canvas, isPhoto: true };
}

function fit(aspect: number, maxW: number, maxH: number) {
  const height = Math.min(maxH, maxW / aspect);
  return { width: height * aspect, height };
}

function points({ canvas, isPhoto }: Source, box: Box): { list: Point[]; cell: number } {
  const rows = Math.max(1, Math.round(box.rows));
  const cols = Math.max(1, Math.round((rows * canvas.width) / canvas.height));
  const grid = document.createElement("canvas");
  grid.width = cols;
  grid.height = rows;
  const ctx = grid.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(canvas, 0, 0, cols, rows);
  const pixels = ctx.getImageData(0, 0, cols, rows).data;

  // A photo with a background still needs soft edges, so fade it into an oval.
  const opaque = pixels[3] > 250 && pixels[(cols - 1) * 4 + 3] > 250;

  const cell = box.height / rows;
  const list: Point[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = (row * cols + col) * 4;
      if (pixels[i + 3] < 128) continue;

      const u = (col + 0.5) / cols - 0.5;
      const v = (row + 0.5) / rows - 0.5;
      let tone = (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;
      if (isPhoto && opaque) tone *= 1 - smoothstep(0.34, 0.5, Math.hypot(u, v * 0.92));
      if (tone < 0.07) continue;

      list.push({
        x: box.cx + u * box.width,
        y: box.cy + v * box.height,
        size: cell * (0.3 + tone * 0.95),
        tone,
        u,
        v,
      });
    }
  }

  return { list, cell };
}

/**
 * Lays the dots out for a `width` x `height` stage, y pointing down.
 * `morph` is a second figure the same dots can travel to.
 */
export function sampleDots(source: Source, width: number, height: number, shapes: Source[] = [], stage = false): Float32Array {
  const narrow = width < 768;
  const aspect = source.canvas.width / source.canvas.height;
  let box: Box;

  if (source.isPhoto) {
    // A photo stands on the bottom edge (a little higher on phones, above the copy).
    const size = stage
      ? fit(aspect, width * 0.95, height * 0.98)
      : fit(aspect, width * (narrow ? 0.9 : 0.46), height * (narrow ? 0.56 : 0.82));
    const cy = height / 2 - size.height / 2 - (narrow && !stage ? height * 0.21 : 0);
    box = { cx: 0, cy, ...size, rows: narrow ? 150 : 230 };
  } else {
    // A word floats in the middle. With shapes it is the hero's fallback, which leaves room around it.
    const size = shapes.length
      ? fit(aspect, width * (narrow ? 0.82 : 0.4), height * 0.42)
      : fit(aspect, width * 0.9, height * 0.85);
    const rows = Math.min(120, Math.max(36, size.height / (narrow ? 3 : 4)));
    box = { cx: 0, cy: shapes.length ? -height * 0.02 : 0, ...size, rows };
  }

  const from = points(source, box);
  const n = from.list.length;

  // Dots keep a fixed left-to-right rank, and every shape is read left to right too, so each dot
  // travels to the same part of the next shape instead of scrambling across it. A shape shows one
  // dot per point; the others sit on the same point at size 0 and grow or shrink there, so
  // nothing appears from the middle of the screen.
  const rank = new Int32Array(n);
  Array.from({ length: n }, (_, i) => i)
    .sort((a, b) => from.list[a].x - from.list[b].x || from.list[a].y - from.list[b].y)
    .forEach((dot, r) => (rank[dot] = r));
  const byRank = new Int32Array(n);
  rank.forEach((r, dot) => (byRank[r] = dot));

  const targets = shapes.slice(0, SHAPES).map((shape) => {
    const size = fit(shape.canvas.width / shape.canvas.height, width * (narrow ? 0.9 : 0.4), height * 0.5);
    const rows = Math.min(64, Math.max(14, size.height / (narrow ? 4.5 : 5.5)));
    const list = points(shape, { cx: narrow ? 0 : width * 0.24, cy: 0, ...size, rows }).list;
    list.sort((a, b) => a.x - b.x || a.y - b.y);
    const m = list.length;
    const point = new Int32Array(n); // which point each dot goes to
    const shown = new Uint8Array(n); // whether it is the one dot drawn there
    const claimed = new Uint8Array(m);
    for (let r = 0; r < n; r++) {
      const dot = byRank[r];
      const k = Math.min(m - 1, Math.floor((r * m) / n));
      point[dot] = k;
      if (!claimed[k]) {
        claimed[k] = 1;
        shown[dot] = 1;
      }
    }
    return { list, point, shown };
  });

  const out = new Float32Array(n * STRIDE);

  from.list.forEach((p, i) => {
    const dome = Math.sqrt(Math.max(0, 1 - (p.u * p.u + p.v * p.v) * 3));
    const seed = Math.random();
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.max(width, height) * (0.3 + Math.random() * 0.6);

    const base = i * STRIDE;
    out.set(
      [
        p.x,
        p.y,
        dome * box.height * 0.14 + p.tone * box.height * 0.07,
        p.size,
        p.tone,
        seed,
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
      ],
      base,
    );

    for (let s = 0; s < SHAPES; s++) {
      // Missing shapes repeat the last one.
      const target = targets[Math.min(s, targets.length - 1)];
      if (!target) {
        out.set([p.x, p.y, 0], base + 8 + s * 3);
        continue;
      }
      const t = target.list[target.point[i]];
      out.set([t.x, t.y, target.shown[i] ? t.size : 0], base + 8 + s * 3);
    }
  });

  return out;
}

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
