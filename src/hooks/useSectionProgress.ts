import { useEffect, type RefObject } from "react";
import { useMotionValue, type MotionValue } from "motion/react";

/**
 * How far through a section we are, 0 to 1, measured straight from the page.
 * (Motion's own `target` tracking mis-reads positions under the layered hero.)
 *
 * - "pinned": a tall section holding a sticky screen. 0 when its top reaches the top of the
 *   screen, 1 when its bottom reaches the bottom of the screen.
 * - "enter": 0 when its top is at the bottom of the screen, 1 once its top is 20% from the top.
 */
export function useSectionProgress(
  ref: RefObject<HTMLElement | null>,
  mode: "pinned" | "enter" = "pinned",
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const vh = window.innerHeight;
      let done: number;
      if (mode === "pinned") {
        const distance = el.offsetHeight - vh;
        done = distance > 0 ? -top / distance : 1;
      } else {
        done = (vh - top) / (vh * 0.8);
      }
      progress.set(Math.min(1, Math.max(0, done)));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // The section's height can change after load (fonts, images, measured widths).
    const resize = new ResizeObserver(update);
    if (ref.current) resize.observe(ref.current);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      resize.disconnect();
    };
  }, [ref, mode, progress]);

  return progress;
}
