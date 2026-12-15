import { Fragment, useRef } from "react";
import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { education, experience, personalInfo, projects } from "../data";
import { useSectionProgress } from "../hooks/useSectionProgress";

const firstName = personalInfo.name.split(" ")[0];
const city = personalInfo.address.split(",")[1].trim();
const current = experience[0];

const paragraph =
  `I'm ${firstName}, a full-stack developer from ${city}. I finished my ${education.degree} ` +
  `and now intern at ${current.title}, working on live projects. ` +
  `I like real-time systems, AI features and clean APIs.`;

const facts = [
  { value: String(projects.length), label: "Projects built" },
  { value: "6", label: "Pull requests merged in Hacktoberfest" },
  { value: "2026", label: "B.Tech in Computer Science" },
];

function Letter({ char, progress, range }: { char: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return <motion.span style={{ opacity }}>{char}</motion.span>;
}

export function About() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const scrollYProgress = useSectionProgress(ref);

  const words = paragraph.split(" ");
  let index = 0;

  return (
    <section id="about" ref={ref} className={`relative ${reduced ? "" : "h-[230svh]"}`}>
      <div className="sticky top-0 z-20 flex h-[100svh] flex-col justify-center overflow-hidden px-5 py-20 md:px-10">
        <div className="md:max-w-[52%]">
          <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
            <span className="h-2 w-2 bg-electric" /> About
          </p>

          <p
            aria-label={paragraph}
            // Sized from the screen height too, so the whole paragraph always fits while pinned.
            style={{ fontSize: "clamp(1.4rem, min(5.6vw, 5.4vh), 3.25rem)" }}
            className="font-display leading-[1.15] tracking-tight"
          >
            {words.map((word, w) => (
              <span key={w} aria-hidden>
                <span className="inline-block">
                  {word.split("").map((char, c) => {
                    const start = (index++ / paragraph.length) * 0.9;
                    return reduced ? (
                      char
                    ) : (
                      <Fragment key={c}>
                        <Letter char={char} progress={scrollYProgress} range={[start, start + 0.04]} />
                      </Fragment>
                    );
                  })}
                </span>{" "}
              </span>
            ))}
          </p>

          <dl className="mt-[clamp(1.5rem,5vh,3rem)] grid grid-cols-3 gap-4 border-t border-bone/15 pt-6">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-2 font-mono text-[10px] uppercase tracking-[0.15em] text-bone/55">{fact.label}</dt>
                <dd className="font-display text-4xl text-electric md:text-5xl">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
