import { motion, useReducedMotion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

/** A heading whose words slide up out of a mask when it scrolls into view. */
export function RevealText({ text, className = "" }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <h2 className={className}>{text}</h2>;

  return (
    // The heading is what the page watches. The words start hidden inside a mask, and a fully
    // clipped element is never reported as visible, so they cannot be the ones watched.
    <motion.h2
      aria-label={text}
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
    >
      {text.split(" ").map((word, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.1em] align-bottom">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: "115%" },
              visible: { y: 0, transition: { duration: 0.9, delay: i * 0.09, ease } },
            }}
          >
            {word}
          </motion.span>{" "}
        </span>
      ))}
    </motion.h2>
  );
}
