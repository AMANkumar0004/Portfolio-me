// Canvas artwork printed on the 3D ID card and woven into its lanyard.
import { personalInfo } from "../data";

const INK = "#141615";
const ELECTRIC = "#2f5bff";
const DISPLAY = "'Bricolage Grotesque', sans-serif";
const SANS = "'Plus Jakarta Sans', sans-serif";
const MONO = "'JetBrains Mono', monospace";

/** Card face size in layout units; the artwork is drawn at SCALE times this. */
export const CARD_W = 250;
export const CARD_H = 380;
const SCALE = 4;

const handle = personalInfo.github.split("/").pop() ?? "";

const rows = [
  ["NAME", personalInfo.name.toUpperCase()],
  ["FOCUS", "FULL-STACK"],
  ["GITHUB", `@${handle.toUpperCase()}`],
  ["EMAIL", personalInfo.email.toUpperCase()],
];

function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return [el, el.getContext("2d")!] as const;
}

/** Deterministic noise so the artwork is identical on every mount. */
function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

export async function loadAssets() {
  const portrait = new Image();
  portrait.src = "/portrait.png";
  await Promise.allSettled([
    portrait.decode(),
    document.fonts.load(`800 40px ${DISPLAY}`),
    document.fonts.load(`700 12px ${SANS}`),
    document.fonts.load(`500 12px ${MONO}`),
  ]);
  return portrait;
}

export function drawFront(portrait: HTMLImageElement) {
  const [el, ctx] = canvas(CARD_W * SCALE, CARD_H * SCALE);
  ctx.scale(SCALE, SCALE);

  ctx.fillStyle = "#f4f4f2";
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // fine security lines
  ctx.strokeStyle = "rgba(47,91,255,0.09)";
  ctx.lineWidth = 0.5;
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    for (let x = 0; x <= CARD_W; x += 5) ctx.lineTo(x, 60 + i * 11 + Math.sin(x / 26 + i * 0.5) * 9);
    ctx.stroke();
  }

  ctx.fillStyle = INK;
  ctx.font = `800 31px ${DISPLAY}`;
  ctx.fillText("DEVELOPER", 18, 66);
  ctx.fillText("CARD", 18, 95);
  ctx.font = `700 12px ${SANS}`;
  ctx.textAlign = "right";
  ctx.fillText("2026", CARD_W - 18, 95);
  ctx.textAlign = "left";

  ctx.fillRect(18, 104, CARD_W - 36, 1);
  ctx.font = `700 9.5px ${SANS}`;
  ctx.fillText("FULL-STACK DEVELOPER // MERN", 18, 117);

  // photo
  const px = 74, py = 127, pw = 102, ph = 122;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 8);
  ctx.fillStyle = "#dfe4e1";
  ctx.fill();
  ctx.clip();
  if (portrait.naturalWidth) {
    const k = Math.max(pw / portrait.naturalWidth, ph / portrait.naturalHeight);
    const w = portrait.naturalWidth * k;
    ctx.drawImage(portrait, px + (pw - w) / 2, py, w, portrait.naturalHeight * k);
  }
  ctx.restore();

  rows.forEach(([label, value], i) => {
    const y = 268 + i * 20;
    ctx.fillStyle = INK;
    ctx.font = `700 8.5px ${SANS}`;
    ctx.fillText(label, 18, y);
    ctx.textAlign = "right";
    ctx.font = `600 8.5px ${SANS}`;
    ctx.fillText(value, CARD_W - 18, y, CARD_W - 80);
    ctx.textAlign = "left";
    for (let x = 18; x < CARD_W - 18; x += 4) ctx.fillRect(x, y + 4, 1.5, 1.5);
  });

  // footer band with barcode
  ctx.fillStyle = ELECTRIC;
  ctx.fillRect(0, 345, CARD_W, CARD_H - 345);
  ctx.fillStyle = "#fff";
  const next = random(41);
  for (let x = 18; x < 132; ) {
    const bar = 0.8 + next() * 2.2;
    ctx.fillRect(x, 353, bar, 19);
    x += bar + 0.9 + next() * 1.6;
  }
  ctx.font = `500 9px ${MONO}`;
  ctx.textAlign = "right";
  ctx.fillText("AK-2026-004", CARD_W - 18, 366);
  return el;
}

export function drawBack() {
  const [el, ctx] = canvas(CARD_W * SCALE, CARD_H * SCALE);
  ctx.scale(SCALE, SCALE);
  ctx.fillStyle = ELECTRIC;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  for (let r = 30; r < 420; r += 16) {
    ctx.beginPath();
    ctx.arc(CARD_W, CARD_H, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff";
  ctx.font = `800 92px ${DISPLAY}`;
  ctx.fillText("AK", 20, 140);
  ctx.font = `700 11px ${SANS}`;
  ctx.fillText(personalInfo.name.toUpperCase(), 22, 172);
  ctx.font = `500 9px ${MONO}`;
  ctx.fillText(`github.com/${handle}`, 22, 190);
  ctx.fillText(personalInfo.email, 22, 205);
  return el;
}

/** One repeat of the woven strap; u runs along the strap, v across it. */
export function drawStrap() {
  const [el, ctx] = canvas(1024, 96);
  ctx.fillStyle = ELECTRIC;
  ctx.fillRect(0, 0, 1024, 96);

  // twill weave
  ctx.lineWidth = 2;
  for (let x = -96; x < 1024; x += 6) {
    ctx.strokeStyle = "rgba(0,0,0,0.16)";
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 96, 96);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.beginPath();
    ctx.moveTo(x + 3, 0);
    ctx.lineTo(x + 99, 96);
    ctx.stroke();
  }

  // stitched, slightly rolled edges
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.fillRect(0, 0, 1024, 6);
  ctx.fillRect(0, 90, 1024, 6);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let x = 0; x < 1024; x += 16) {
    ctx.fillRect(x, 11, 10, 3);
    ctx.fillRect(x, 82, 10, 3);
  }

  ctx.fillStyle = "#fff";
  ctx.font = `800 38px ${DISPLAY}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(`${personalInfo.name.toUpperCase()}  •  FULL-STACK  •`, 512, 50, 990);
  return el;
}
