import { Fragment, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight, Github } from "lucide-react";
import { personalInfo, projects } from "../data";

type Project = (typeof projects)[number];

function Card({ project, index, progress }: { project: Project; index: number; progress: MotionValue<number> }) {
  const reduced = useReducedMotion();
  // Cards underneath shrink a little as later ones slide over them.
  const depth = projects.length - 1 - index;
  const scale = useTransform(progress, [index / projects.length, 1], [1, 1 - depth * 0.03]);
  const repo = "repo" in project ? project.repo : undefined;

  return (
    // Cards only stack on screens tall and wide enough to show a whole card.
    <div
      className="mb-6 [@media(min-width:1024px)_and_(min-height:700px)]:sticky"
      style={{ top: `${96 + index * 18}px` }}
    >
      <motion.article
        style={{ scale: reduced ? 1 : scale }}
        className="mx-auto grid max-w-6xl origin-top gap-8 rounded-[2rem] border border-bone/20 bg-[#121214] p-5 md:p-8 lg:grid-cols-[1fr_1.15fr]"
      >
        <div className="flex flex-col">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-display text-6xl text-electric md:text-7xl">{String(index + 1).padStart(2, "0")}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone/55">{project.date}</span>
          </div>
          <h3 className="mt-4 font-display text-4xl tracking-tight md:text-5xl">{project.title}</h3>
          <p className="mt-2 text-bone/65">{project.subtitle}</p>

          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-bone/45">What I built</p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-bone/75">
            {project.details.slice(0, 3).map((detail) => (
              <li key={detail} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-electric" />
                {detail}
              </li>
            ))}
          </ul>

          <ul className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <li key={tech} className="rounded-full border border-bone/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-bone/65">
                {tech}
              </li>
            ))}
          </ul>

          <div className="mt-auto flex flex-wrap gap-3 pt-8">
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-full bg-electric px-6 py-3 text-xs font-bold uppercase tracking-widest text-bone transition-colors hover:bg-bone"
            >
              Live project <ArrowUpRight className="h-4 w-4" />
            </a>
            {repo && (
              <a
                href={repo}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-bone/30 px-6 py-3 text-xs font-bold uppercase tracking-widest transition-colors hover:border-electric hover:text-electric"
              >
                <Github className="h-4 w-4" /> Code
              </a>
            )}
          </div>
        </div>

        <a
          href={project.link}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${project.title}`}
          className="group order-first block aspect-[16/10] overflow-hidden rounded-3xl border border-bone/10 lg:order-last lg:self-center"
        >
          <img
            src={project.image}
            alt={`${project.title} screenshot`}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
        </a>
      </motion.article>
    </div>
  );
}

export function Projects() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section id="work" className="relative z-20 bg-ink px-4 py-24 md:px-10">
      <h2 className="mb-16 text-center font-display text-[18vw] uppercase leading-[0.85] tracking-[-0.03em] md:text-[11vw]">
        Work<span className="text-electric">.</span>
      </h2>

      <div ref={ref}>
        {projects.map((project, index) => (
          <Fragment key={project.title}>
            <Card project={project} index={index} progress={scrollYProgress} />
          </Fragment>
        ))}
      </div>

      <p className="mt-10 text-center">
        <a
          href={personalInfo.github}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-xs uppercase tracking-[0.18em] underline decoration-electric underline-offset-8 hover:text-electric"
        >
          More on GitHub
        </a>
      </p>
    </section>
  );
}
