import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";

const words = ["Full-stack", "Real-time", "MERN", "AI apps", "Clean APIs", "TypeScript"];

/**
 * A tilted band that sits across the seam between two sections. It drifts sideways forever
 * and leans with the scroll speed (both stop with reduced motion).
 */
export function Ticker() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const lean = useSpring(useTransform(velocity, [-3000, 3000], [14, -14], { clamp: true }), {
    stiffness: 180,
    damping: 28,
  });
  const run = [...words, ...words, ...words, ...words];

  return (
    <div aria-hidden className="relative z-30 h-0 overflow-x-clip">
      <motion.div
        style={{ rotate: -2, skewX: reduced ? 0 : lean }}
        className="absolute inset-x-[-5%] top-0 -translate-y-1/2 overflow-hidden bg-bone py-4 text-ink shadow-[0_18px_50px_-12px_rgba(0,0,0,0.55)] md:py-5"
      >
        <div className="flex w-max animate-[ticker_40s_linear_infinite] motion-reduce:animate-none">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {run.map((word, i) => (
                <span key={i} className="flex items-center font-display text-4xl uppercase tracking-tight md:text-6xl">
                  <span className="px-6 md:px-10">{word}</span>
                  <span className="text-ink">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
