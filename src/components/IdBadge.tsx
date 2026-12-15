import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { personalInfo } from "../data";

const handle = personalInfo.github.split("/").pop() ?? "";

const rows = [
  { label: "NAME", value: personalInfo.name.toUpperCase() },
  { label: "FOCUS", value: "FULL-STACK" },
  { label: "GITHUB", value: `@${handle.toUpperCase()}` },
  { label: "EMAIL", value: personalInfo.email.toUpperCase() },
];

// Geometry (unscaled px)
const W = 236; // sleeve width
const CLIP = 50; // clip height above the sleeve
const STRAP = 240; // lanyard length above the clip

// Physics
const G = 3000; // gravity, px/s²
const HANG_DAMPING = 0.5; // pendulum air drag, 1/s

/**
 * Lanyard ID card, shown only while the About section is on screen.
 * It hangs from its lanyard (a damped pendulum) and is never released: hold and drag it,
 * let go and it swings back. It drops in on its lanyard each time About is entered.
 */
export function IdBadge() {
  const reduced = useReducedMotion();
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;

    let H = body.offsetHeight;
    const ro = new ResizeObserver(() => (H = body.offsetHeight));
    ro.observe(body);

    const about = document.getElementById("about");
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    let th = 0; // hang angle (CSS rotation, clockwise +)
    let w = 0;
    let dropY = -1000;
    let dropV = 0;
    let shown = false;
    let shownAt = 0;

    let drag: null | { th0: number; phi0: number } = null;
    let px = 0, py = 0;

    const angDiff = (t: number) => Math.atan2(Math.sin(t), Math.cos(t));

    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt0 = Math.min(1 / 30, Math.max(0.0001, (now - last) / 1000));
      last = now;

      const r = about?.getBoundingClientRect();
      const visible = !!r && r.top < vh * 0.5 && r.bottom > 0;

      if (visible && !shown) {
        // entering About: drop in on the lanyard
        dropY = reduced ? 0 : -1000;
        dropV = 0;
        th = reduced ? 0 : 0.2;
        w = 0;
        shownAt = now + (reduced ? 0 : 250);
      }
      shown = visible;
      if (!visible) {
        body.style.visibility = "hidden";
        drag = null;
        return;
      }

      const s = vw < 768 ? 0.6 : 1;
      const R = (H / 2 + CLIP + STRAP) * s;
      const pivotX = vw - (vw < 768 ? 8 : 170) - (W * s) / 2;
      const pivotY = dropY;

      if (now >= shownAt && (dropY !== 0 || dropV !== 0)) {
        dropV += (90 * (0 - dropY) - 12 * dropV) * dt0;
        dropY += dropV * dt0;
        if (Math.abs(dropY) < 0.5 && Math.abs(dropV) < 5) dropY = dropV = 0;
      }

      const n = Math.ceil(dt0 / (1 / 240));
      const dt = dt0 / n;
      for (let i = 0; i < n; i++) {
        let alpha: number;
        if (drag) {
          const phi = -Math.atan2(px - pivotX, py - pivotY);
          const target = Math.max(-1.3, Math.min(1.3, drag.th0 + angDiff(phi - drag.phi0)));
          alpha = 420 * (target - th) - 32 * w;
        } else {
          alpha = -(G / R) * Math.sin(th) - HANG_DAMPING * w;
        }
        w += alpha * dt;
        th += w * dt;
      }

      const x = pivotX - R * Math.sin(th);
      const y = pivotY + R * Math.cos(th);
      body.style.transform = `translate(${x - W / 2}px, ${y - H / 2}px) rotate(${th}rad) scale(${s})`;
      body.style.visibility = "visible";
    };
    raf = requestAnimationFrame(frame);

    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    const onUp = () => {
      drag = null;
      body.style.cursor = "grab";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      px = e.clientX;
      py = e.clientY;
      const s = vw < 768 ? 0.6 : 1;
      const pivotX = vw - (vw < 768 ? 8 : 170) - (W * s) / 2;
      drag = { th0: th, phi0: -Math.atan2(px - pivotX, py - dropY) };
      body.style.cursor = "grabbing";
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    };
    body.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      body.removeEventListener("pointerdown", onDown);
      onUp();
    };
  }, [reduced]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[45] overflow-hidden" aria-hidden>
      <div
        ref={bodyRef}
        className="pointer-events-auto absolute left-0 top-0 w-[236px] cursor-grab select-none"
        style={{ touchAction: "none", visibility: "hidden", transformOrigin: "50% 50%" }}
      >
        {/* lanyard strap */}
        <div
          className="pointer-events-none absolute left-1/2 w-[26px] -translate-x-1/2 bg-gradient-to-r from-bone/80 via-white to-bone/80 shadow-[0_0_20px_rgba(0,0,0,0.4)]"
          style={{ height: STRAP + 6, top: -(CLIP + STRAP) + 4 }}
        />
        {/* swivel clip */}
        <svg
          viewBox="0 0 40 62"
          className="pointer-events-none absolute left-1/2 h-[62px] w-10 -translate-x-1/2"
          style={{ top: -CLIP }}
          fill="none"
        >
          <rect x="13" y="0" width="14" height="10" rx="2" fill="#c9ced6" stroke="#8a919c" />
          <path d="M20 10v14" stroke="#9aa1ad" strokeWidth="3" />
          <path d="M12 28a8 8 0 0 1 16 0v22a8 8 0 0 1-16 0z" stroke="#d6dbe2" strokeWidth="4" fill="none" />
          <path d="M12 38h16" stroke="#8a919c" strokeWidth="2" />
        </svg>

        {/* clear sleeve + card */}
        <div className="rounded-[18px] border border-white/40 bg-white/20 p-[9px] shadow-[0_30px_60px_rgba(0,0,0,0.5)] backdrop-blur-sm">
          <div className="mx-auto mb-1.5 h-[6px] w-[44px] rounded-full bg-black/40" />
          <div className="relative rounded-[10px] bg-[#f4f4f2] px-4 pb-3 pt-4 text-[#141615]">
            <h4 className="font-display text-[27px] leading-[0.95] tracking-[-0.02em]">
              DEVELOPER
              <br />
              CARD
            </h4>
            <span className="absolute right-4 top-[52px] text-[11px] font-bold">2026</span>
            <p className="mt-3 border-t border-[#222] pt-[5px] text-[9px] font-bold tracking-[0.02em]">
              FULL-STACK DEVELOPER // MERN
            </p>
            <div
              className="mx-auto my-3 h-[104px] w-[86px] rounded-md bg-[#dfe4e1] bg-cover bg-top shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]"
              style={{ backgroundImage: "url(/portrait.png)" }}
            />
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-end justify-between gap-2 border-b-[1.5px] border-dotted border-[#333] pb-[3px] pt-[6px] text-[8px] font-bold"
              >
                <span>{row.label}</span>
                <b className="font-semibold">{row.value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
