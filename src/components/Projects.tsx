import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { personalInfo, projects } from "../data";
import { useSectionProgress } from "../hooks/useSectionProgress";

// Laptop size in CSS units (scaled to the screen later).
const W = 960; // width
const H = 600; // lid height (16:10 screen)
const D = 600; // base depth
const T = 16; // base thickness

// Share of the scroll spent opening the lid; the rest is split between projects.
const OPEN = 0.3;
const N = projects.length;

const ease = [0.22, 1, 0.36, 1] as const;

const aluminium = "linear-gradient(180deg,#d9dde3 0%,#b9bec6 100%)";

function Keyboard() {
  return (
    <div className="absolute inset-x-[7%] top-[7%] bottom-[34%] rounded-[10px] bg-[#16171a] p-[10px] shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)]">
      <div
        className="h-full w-full"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg,#2a2c31 0 calc(6.5% - 5px),transparent calc(6.5% - 5px) 6.5%)," +
            "repeating-linear-gradient(180deg,transparent 0 calc(20% - 5px),#16171a calc(20% - 5px) 20%)",
          backgroundBlendMode: "normal",
          WebkitMaskImage: "repeating-linear-gradient(180deg,#000 0 calc(20% - 5px),transparent calc(20% - 5px) 20%)",
          maskImage: "repeating-linear-gradient(180deg,#000 0 calc(20% - 5px),transparent calc(20% - 5px) 20%)",
        }}
      />
    </div>
  );
}

export function Projects() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const progress = useSectionProgress(ref);
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(!!reduced);
  const [fit, setFit] = useState(0.8);

  // Scale the laptop to the screen.
  useEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const wide = vw >= 1024;
      setFit(Math.min((vw * (wide ? 0.6 : 0.94)) / W, (vh * (wide ? 0.72 : 0.5)) / (H + T)));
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
  const rise = useTransform(progress, [0, OPEN], reduced ? [0, 0] : [0, 1]);
  const y = useTransform(rise, (r) => (-0.32 + r * 0.82) * H * fit);
  const scale = useTransform(rise, (r) => fit * (0.86 + 0.14 * r));
  const screenOn = useTransform(progress, [OPEN * 0.55, OPEN * 0.85], reduced ? [1, 1] : [0, 1]);
  const hint = useTransform(progress, [0, 0.04], [1, 0]);

  const project = projects[index];
  const repo = "repo" in project ? project.repo : undefined;
  const key = project.title.toLowerCase();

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
        <div
          className="absolute inset-x-0 top-1/2 flex justify-center"
          style={{ perspective: 2600, perspectiveOrigin: "50% 35%" }}
        >
          <motion.div
            style={{
              width: W,
              height: 0,
              y,
              scale,
              rotateX: tilt,
              transformStyle: "preserve-3d",
              transformOrigin: "50% 0",
            }}
          >
            {/* base: top deck, front lip */}
            <div
              className="absolute left-0 top-0 rounded-b-[26px] rounded-t-[6px]"
              style={{
                width: W,
                height: D,
                background: aluminium,
                transformOrigin: "50% 0",
                transform: "rotateX(90deg)",
                backfaceVisibility: "hidden",
                boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.35)",
              }}
            >
              <Keyboard />
              <div className="absolute bottom-[7%] left-1/2 h-[22%] w-[34%] -translate-x-1/2 rounded-[12px] border border-black/10 bg-[#cdd1d8] shadow-[inset_0_1px_3px_rgba(255,255,255,0.7)]" />
            </div>
            <div
              className="absolute left-0 top-0 rounded-b-[14px]"
              style={{
                width: W,
                height: T,
                background: "linear-gradient(180deg,#a9aeb6,#7e838b)",
                transform: `translateZ(${D}px)`,
                backfaceVisibility: "hidden",
              }}
            >
              <div className="mx-auto h-[5px] w-[130px] rounded-b-[8px] bg-black/25" />
            </div>

            {/* lid, hinged on the back edge of the base */}
            <div style={{ transform: "translateY(-3px)", transformStyle: "preserve-3d" }}>
              <motion.div
                className="absolute left-0"
                style={{
                  top: -H,
                  width: W,
                  height: H,
                  rotateX: lid,
                  transformOrigin: "50% 100%",
                  transformStyle: "preserve-3d",
                }}
              >
                {/* inside face: bezel + screen */}
                <div
                  className="absolute inset-0 rounded-[22px] bg-[#0a0a0b] p-[14px] shadow-[0_0_0_2px_#9ca1aa]"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <div className="absolute left-1/2 top-[5px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[#1c1d20]" />
                  <motion.div
                    style={{ opacity: screenOn }}
                    className="relative h-full w-full overflow-hidden rounded-[6px] bg-black"
                  >
                    <AnimatePresence mode="popLayout">
                      <motion.a
                        key={project.title}
                        href={project.link}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${project.title}`}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, ease }}
                        className="absolute inset-0 block"
                      >
                        <img
                          src={project.image}
                          alt={`${project.title} screenshot`}
                          className="h-full w-full object-cover object-top"
                          draggable={false}
                        />
                      </motion.a>
                    </AnimatePresence>
                    <motion.div
                      key={`flash-${index}`}
                      initial={{ opacity: opened ? 0.5 : 0 }}
                      animate={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="pointer-events-none absolute inset-0 bg-white"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0)_38%)]" />
                  </motion.div>
                </div>
                {/* outside face */}
                <div
                  className="absolute inset-0 rounded-[22px]"
                  style={{
                    background: aluminium,
                    transform: "rotateY(180deg)",
                    backfaceVisibility: "hidden",
                    boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.35)",
                  }}
                >
                  <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/10" />
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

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
