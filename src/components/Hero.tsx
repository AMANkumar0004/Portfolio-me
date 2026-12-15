import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { personalInfo } from "../data";

const [firstName, lastName] = personalInfo.name.toUpperCase().split(" ");
const city = personalInfo.address.split(",")[1].trim();

const labels = [
  { title: "MERN", note: "End to end", position: "left-[16%] top-[58%]" },
  { title: "Real-time", note: "Socket.io", position: "right-[16%] top-[19%]" },
  { title: "AI", note: "Gemini apps", position: "right-[9%] top-[58%]" },
];

export function Hero() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const fade = useTransform(scrollY, [0, 200], [1, 0]);

  const reveal = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, filter: "blur(14px)", y: 18 },
    animate: { opacity: 1, filter: "blur(0px)", y: 0 },
    transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    // No z-index on the section: the name (below) and copy (above) sandwich the dot canvas.
    <section id="top" className="relative h-[100svh] min-h-[600px] overflow-hidden">
      <motion.h1
        {...reveal(0.1)}
        aria-label={personalInfo.name}
        className="pointer-events-none absolute inset-x-0 top-[24%] z-0 flex flex-col items-center font-display text-[31vw] uppercase leading-[0.8] tracking-[-0.04em] text-bone/20 md:top-[27%] md:flex-row md:justify-center md:gap-[0.22em] md:text-[15.5vw]"
      >
        <span aria-hidden>{firstName}</span>
        <span aria-hidden>{lastName}</span>
      </motion.h1>

      <motion.div
        style={{ opacity: fade }}
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-ink via-ink/25 via-30% to-transparent"
      />

      <motion.p
        {...reveal(0.5)}
        className="absolute left-5 top-24 z-20 font-display text-5xl leading-none tracking-tight md:left-10 md:top-28 md:text-7xl"
      >
        Full-stack
      </motion.p>

      {labels.map((label, i) => (
        <motion.div
          key={label.title}
          {...reveal(1.2 + i * 0.15)}
          className={`absolute z-20 hidden gap-3 font-mono text-[11px] uppercase tracking-[0.18em] lg:flex ${label.position}`}
        >
          <span className="mt-1 h-2 w-2 bg-electric" />
          <span>
            {label.title}
            <span className="block text-bone/50">{label.note}</span>
          </span>
        </motion.div>
      ))}

      <div className="absolute inset-x-5 bottom-6 z-20 flex flex-col-reverse gap-6 md:inset-x-10 md:bottom-10 md:flex-row md:items-end md:justify-between">
        <motion.div {...reveal(0.8)} className="max-w-xs">
          <p className="text-sm leading-relaxed text-bone/75">
            I build full-stack web apps: real-time chat, AI features and the APIs behind them. Based in {city}.
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href="#work"
              className="rounded-full bg-electric px-7 py-3 text-xs font-bold uppercase tracking-widest text-bone transition-colors hover:bg-bone"
            >
              View work
            </a>
            <a
              href="#contact"
              className="rounded-full border border-bone/30 px-7 py-3 text-xs font-bold uppercase tracking-widest transition-colors hover:border-electric hover:text-electric"
            >
              Contact
            </a>
          </div>
        </motion.div>

        <motion.p
          {...reveal(0.65)}
          className="self-end font-display text-5xl leading-none tracking-tight md:text-7xl"
        >
          developer<span className="text-electric">.</span>
        </motion.p>
      </div>
    </section>
  );
}
