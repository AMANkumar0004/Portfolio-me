import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { personalInfo, projects } from "../data";
import { useSectionProgress } from "../hooks/useSectionProgress";
import type { LaptopState, ScreenRect } from "../lib/laptopScene";

// Laptop size in scene units (kept here so three.js stays out of the main bundle).
const LAPTOP_W = 960;
const LAPTOP_H = 612;

// Share of the scroll spent opening the lid; the rest is split between projects.
const OPEN = 0.3;
const N = projects.length;

const ease = [0.22, 1, 0.36, 1] as const;

export function Projects() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const progress = useSectionProgress(ref);
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(!!reduced);
  const [noWebgl, setNoWebgl] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [fit, setFit] = useState(0.8);

  // Scale the laptop to the screen.
  useEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const wide = vw >= 1024;
      setFit(Math.min((vw * (wide ? 0.6 : 0.94)) / LAPTOP_W, (vh * (wide ? 0.72 : 0.5)) / LAPTOP_H));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useMotionValueEvent(progress, "change", (p) => {
    if (reduced) return;
    setOpened(p >= OPEN);
    setIndex(Math.min(N - 1, Math.max(0, Math.floor(((p - OPEN) / (1 - OPEN)) * N))));
  });

  // Lid angle (closed = flat on the base, open = upright), camera tilt, position and size.
  const lid = useTransform(progress, [0, OPEN * 0.8], reduced ? [0, 0] : [-90, 0]);
  const tilt = useTransform(progress, [0, OPEN], reduced ? [-3, -3] : [-58, -3]);
  const rise = useTransform(progress, [0, OPEN], reduced ? [1, 1] : [0, 1]);
  const screenOn = useTransform(progress, [OPEN * 0.55, OPEN * 0.85], reduced ? [1, 1] : [0, 1]);
  const hint = useTransform(progress, [0, 0.04], [1, 0]);

  const project = projects[index];
  const repo = "repo" in project ? project.repo : undefined;
  const key = project.title.toLowerCase();

  // The 3D scene reads the latest scroll values every frame.
  const state = useRef<() => LaptopState>(null!);
  state.current = () => ({
    lid: lid.get(),
    tilt: tilt.get(),
    rise: rise.get(),
    screenOn: screenOn.get(),
    fit,
    index,
  });

  // three.js is loaded on demand so it doesn't delay the first paint.
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const placeLink = (rect: ScreenRect | null) => {
      const link = linkRef.current;
      if (!link) return;
      link.style.display = rect ? "block" : "none";
      if (rect) {
        Object.assign(link.style, {
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
        });
      }
    };
    import("../lib/laptopScene")
      .then(({ createLaptop }) => {
        if (cancelled || !canvasRef.current) return;
        const images = projects.map((p) => p.image);
        dispose = createLaptop(canvasRef.current, images, () => state.current(), placeLink);
      })
      .catch((error) => {
        console.warn("3D laptop could not start (WebGL unavailable?)", error);
        setNoWebgl(true);
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  const go = (to: number) => {
    if (to < 0 || to >= N) return;
    if (reduced || !ref.current) {
      setIndex(to);
      return;
    }
    const top = ref.current.getBoundingClientRect().top + window.scrollY;
    const distance = ref.current.offsetHeight - window.innerHeight;
    const target = top + (OPEN + ((to + 0.5) / N) * (1 - OPEN)) * distance;
    if (lenis) lenis.scrollTo(target, { duration: 1.2 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  };

  return (
    <section
      id="work"
      ref={ref}
      className="relative z-20"
      style={{ height: reduced ? "100svh" : `${N * 100 + 260}svh` }}
    >
      <div
        className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden"
        style={{
          background:
            "radial-gradient(120% 70% at 50% 108%, #2f5bff 0%, rgba(47,91,255,0.55) 28%, rgba(47,91,255,0) 62%), linear-gradient(180deg,#0b0b0c 0%,#0d1233 55%,#16288f 100%)",
        }}
      >
        <p className="absolute left-5 top-6 z-30 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] md:left-10">
          <span className="h-2 w-2 bg-electric" /> Selected work
        </p>

        {/* laptop */}
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
        {/* kept over the 3D screen so it stays a real link */}
        <a
          ref={linkRef}
          href={project.link}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${project.title}`}
          className="absolute z-10 hidden"
        />
        {noWebgl && (
          <a
            href={project.link}
            target="_blank"
            rel="noreferrer"
            className="absolute left-1/2 top-1/2 z-10 w-[min(94vw,640px)] -translate-x-1/2 -translate-y-1/2"
          >
            <img
              src={project.image}
              alt={`${project.title} screenshot`}
              className="aspect-[16/10] w-full rounded-lg object-cover object-top"
            />
          </a>
        )}

        {/* scroll hint */}
        <motion.p
          style={{ opacity: hint }}
          className="absolute inset-x-0 bottom-8 z-30 text-center font-mono text-[11px] uppercase tracking-[0.18em] text-bone/70"
        >
          Scroll to open
        </motion.p>

        {/* project UI, shown once the lid is fully open */}
        <AnimatePresence>
          {opened && (
            <motion.div
              key="ui"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-none absolute inset-0 z-30"
            >
              {/* ticket */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`ticket-${index}`}
                  initial={{ opacity: 0, y: -60, rotate: -6 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  exit={{ opacity: 0, y: -40, rotate: 4, transition: { duration: 0.3 } }}
                  transition={{ duration: 0.8, ease: [0.3, 1.4, 0.5, 1] }}
                  style={{ transformOrigin: "50% 0" }}
                  className="pointer-events-auto absolute right-4 top-20 w-[210px] rounded-[3px] bg-white px-5 pb-1 pl-7 pt-4 text-[#0d0f0e] shadow-[0_18px_40px_rgba(0,0,0,0.35)] md:right-8 md:top-24 md:w-[300px] md:px-8 md:pb-2 md:pl-11 md:pt-6"
                >
                  {["left-3 top-3", "right-3 top-3", "left-3 bottom-3", "right-3 bottom-3"].map((pos) => (
                    <span
                      key={pos}
                      className={`absolute ${pos} h-4 w-4 rounded-full bg-[#1b2c8f] shadow-[inset_0_2px_3px_rgba(0,0,0,0.35)]`}
                    />
                  ))}
                  <h3
                    className={`whitespace-nowrap text-right font-display uppercase leading-none tracking-[-0.01em] ${
                      project.title.length > 9 ? "text-2xl md:text-[30px]" : "text-3xl md:text-[40px]"
                    }`}
                  >
                    {project.title}
                  </h3>
                  <div className="mt-2 md:mt-3">
                    {[project.date.toUpperCase(), project.stack.slice(0, 2).join(" / ").toUpperCase(), "PORTFOLIO"].map(
                      (row) => (
                        <p
                          key={row}
                          className="border-b-[1.5px] border-dotted border-[#2a2a2a] pb-[3px] pt-1 text-right text-[10px] font-bold tracking-[0.02em] md:text-xs"
                        >
                          {row}
                        </p>
                      ),
                    )}
                  </div>
                  <div className="h-3 md:h-4" />
                </motion.div>
              </AnimatePresence>

              {/* description */}
              <div className="absolute bottom-24 left-5 right-5 md:bottom-auto md:left-7 md:right-auto md:top-[34%] md:w-[210px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`desc-${index}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10, transition: { duration: 0.25 } }}
                    transition={{ duration: 0.6, ease }}
                  >
                    <p className="text-base font-bold tracking-tight md:text-lg">{`// ${key}`}</p>
                    <p className="mt-2 text-sm font-medium leading-[1.4] text-bone/90 md:mt-3.5">
                      — {project.subtitle}
                    </p>
                    <p className="mt-3 hidden text-[13px] leading-[1.45] text-bone/70 md:block">
                      {project.details[0]}
                    </p>
                    <p className="mt-4 font-mono text-xs font-bold tracking-[0.16em] text-bone/70 md:mt-5">
                      {String(index + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
                    </p>
                    <div className="pointer-events-auto mt-4 flex gap-4 text-[11px] font-bold uppercase tracking-widest">
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 underline decoration-bone/50 underline-offset-4 hover:decoration-bone"
                      >
                        Live <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                      {repo && (
                        <a
                          href={repo}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 underline decoration-bone/50 underline-offset-4 hover:decoration-bone"
                        >
                          Code <Github className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* prev / next */}
              {[
                { dir: -1, label: "previous", Icon: ArrowLeft, pos: "left-5 md:left-[6vw]", fill: false },
                { dir: 1, label: "next", Icon: ArrowRight, pos: "right-5 md:right-[6vw]", fill: true },
              ].map(({ dir, label, Icon, pos, fill }) => {
                const disabled = index + dir < 0 || index + dir >= N;
                return (
                  <button
                    key={label}
                    type="button"
                    disabled={disabled}
                    onClick={() => go(index + dir)}
                    aria-label={`${label} project`}
                    className={`group pointer-events-auto absolute bottom-6 flex flex-col items-center gap-2 text-bone transition-opacity md:bottom-[14vh] ${pos} ${
                      disabled ? "opacity-40" : ""
                    }`}
                  >
                    <span
                      className={`grid h-[46px] w-[46px] place-items-center rounded-full border-[1.6px] border-current transition-transform group-enabled:group-hover:scale-110 md:h-[50px] md:w-[50px] ${
                        fill ? "bg-bone text-ink" : ""
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span className="text-center text-[13px] font-semibold leading-[1.05]">
                      {label}
                      <br />
                      project
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <a
          href={personalInfo.github}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-2 left-1/2 z-30 hidden -translate-x-1/2 font-mono text-[11px] uppercase tracking-[0.18em] text-bone/60 underline decoration-electric underline-offset-8 hover:text-bone md:block"
        >
          More on GitHub
        </a>
      </div>
    </section>
  );
}
