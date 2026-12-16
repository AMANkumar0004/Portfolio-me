import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

/**
 * 3D lanyard ID card, shown only while the About section is on screen.
 * It drops in each time About is entered; hold and drag it, let go and it swings back.
 * three.js is loaded on demand so it doesn't delay the first paint.
 */
export function IdBadge() {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;
    import("../lib/badgeScene")
      .then(async ({ createBadge }) => {
        if (cancelled) return;
        const cleanup = await createBadge(canvas, !!reduced);
        if (cancelled) cleanup();
        else dispose = cleanup;
      })
      .catch((error) => console.warn("ID card could not start (WebGL unavailable?)", error));

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[45] h-full w-full"
      style={{ visibility: "hidden" }}
      aria-hidden
    />
  );
}
