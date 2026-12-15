import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { skills, type Skill } from "../data";

function Row({ items, x }: { items: Skill[]; x?: MotionValue<string> }) {
  // Repeated so the row never runs out while it slides. Without motion, the list wraps once.
  const list = x ? [...items, ...items, ...items] : items;

  return (
    <motion.ul style={{ x }} className={`flex gap-3 ${x ? "w-max" : "flex-wrap justify-center px-5"}`}>
      {list.map((skill, i) => (
        <li
          key={i}
          aria-hidden={i >= items.length || undefined}
          className="flex shrink-0 items-center gap-3 rounded-full border border-bone/15 px-6 py-4 font-display text-xl tracking-tight md:text-3xl"
        >
          <img src={skill.icon} alt="" loading="lazy" className={`h-7 w-7 md:h-9 md:w-9 ${skill.invert ? "invert" : ""}`} />
          {skill.label}
        </li>
      ))}
    </motion.ul>
  );
}

export function SkillMarquee() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const left = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const right = useTransform(scrollYProgress, [0, 1], ["-40%", "-10%"]);

  return (
    <section ref={ref} aria-label="Skills" className="relative z-20 space-y-3 overflow-hidden bg-ink py-24">
      <Row items={skills.languages} x={reduced ? undefined : left} />
      <Row items={skills.tools} x={reduced ? undefined : right} />
    </section>
  );
}
