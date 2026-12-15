import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion } from "motion/react";
import { timeline, type TimelineEntry } from "../data";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useSectionProgress } from "../hooks/useSectionProgress";
import { RevealText } from "./ui/RevealText";

const kindLabel: Record<TimelineEntry["kind"], string> = {
  work: "Work",
  "open-source": "Open source",
  study: "Study",
};

const count = timeline.length;
const pad = (n: number) => String(n).padStart(2, "0");
const last = timeline[count - 1];

/** A faint dot grid, echoing the dots of the hero. */
const dotGrid = {
  backgroundImage: "radial-gradient(rgba(11,11,12,0.14) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
};

function Card({ entry, trim }: { entry: TimelineEntry; trim: boolean }) {
  return (
    <article className="w-full rounded-3xl border border-ink/15 bg-[#f7f3ea] p-5 shadow-[0_18px_40px_-24px_rgba(11,11,12,0.4)]">
      <p className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="bg-electric px-2 py-1 text-bone">{kindLabel[entry.kind]}</span>
        <span className="text-right text-ink/55">{entry.date}</span>
      </p>
      <h3 className="mt-4 font-display text-2xl leading-tight tracking-tight md:text-[1.7rem] [@media(max-height:760px)]:mt-3 [@media(max-height:760px)]:text-xl">
        {entry.title}
      </h3>
      <p className="mt-1 text-sm text-ink/65">{entry.role}</p>
      {entry.location && (
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-ink/45 [@media(max-height:760px)]:hidden">
          {entry.location}
        </p>
      )}

      {entry.chips && (
        <ul className={`mt-4 flex-wrap gap-2 ${trim ? "hidden [@media(min-height:761px)]:flex" : "flex"}`}>
          {entry.chips.map((chip) => (
            <li key={chip} className="rounded-full border border-ink/20 px-3 py-1 font-mono text-[10px] uppercase tracking-wider">
              {chip}
            </li>
          ))}
        </ul>
      )}

      {entry.details.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/70">
          {entry.details.slice(0, trim ? 2 : undefined).map((detail, i) => (
            <li
              key={detail}
              // On short screens only the first point shows; the full list is in the vertical layout.
              className={`flex gap-2 ${trim && i === 1 ? "hidden [@media(min-height:761px)]:flex" : ""}`}
            >
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 bg-ink" />
              <span className={trim ? "line-clamp-2" : ""}>{detail}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function HorizontalTimeline() {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const nodeX = useRef<number[]>([]);
  const progress = useSectionProgress(ref);

  const x = useMotionValue(0);
  const fill = useMotionValue(0);
  const [size, setSize] = useState({ track: 0, vw: 0, vh: 0 });
  const [passed, setPassed] = useState(0);

  // Measure the track and where each node sits along it.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const trackLeft = track.getBoundingClientRect().left;
      nodeX.current = nodeRefs.current.map((node) => {
        if (!node) return 0;
        const rect = node.getBoundingClientRect();
        return rect.left + rect.width / 2 - trackLeft;
      });
      const next = { track: track.scrollWidth, vw: window.innerWidth, vh: window.innerHeight };
      setSize((prev) => (prev.track === next.track && prev.vw === next.vw && prev.vh === next.vh ? prev : next));
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Scroll progress slides the track, draws the blue line, and counts the nodes it has passed.
  useEffect(() => {
    const distance = Math.max(0, size.track - size.vw);
    const update = () => {
      const offset = -progress.get() * distance;
      x.set(offset);
      const lead = -offset + size.vw * (0.16 + 0.55 * progress.get());
      fill.set(size.track ? Math.min(1, Math.max(0, lead / size.track)) : 0);
      setPassed(nodeX.current.filter((n) => n <= lead).length);
    };
    update();
    return progress.on("change", update);
  }, [progress, size, x, fill]);

  const distance = Math.max(0, size.track - size.vw);
  const current = Math.min(count, Math.max(1, passed));

  return (
    <section
      id="experience"
      ref={ref}
      className="relative z-20 rounded-t-[2.5rem] bg-bone text-ink md:rounded-t-[4rem]"
      style={{ height: size.track ? size.track - size.vw + size.vh : "320svh" }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden rounded-t-[inherit] bg-bone" style={dotGrid}>
        {/* Title, counter and progress */}
        <div className="absolute inset-x-0 top-0 z-10 px-5 pt-[88px] md:px-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(1.8rem,5.5vh,3.5rem)] uppercase leading-none tracking-[-0.03em]">
              Experience
            </h2>
            <p aria-hidden className="font-mono text-xs uppercase tracking-[0.18em]">
              <span className="text-ink">{pad(current)}</span> <span className="text-ink/45">/ {pad(count)}</span>
            </p>
          </div>
          <div className="mt-3 h-px bg-ink/15">
            <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-ink" />
          </div>
        </div>

        {/* The track: a line with a node and a card for each entry */}
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="absolute bottom-5 left-0 top-[164px] flex w-max items-stretch pl-[8vw] pr-[10vw] [--card:min(84vw,420px)] [--line:20%] md:[--line:50%]"
        >
          <div aria-hidden className="absolute left-0 right-0 top-[var(--line)] h-px bg-ink/25" />
          <motion.div
            aria-hidden
            style={{ scaleX: fill }}
            className="absolute left-0 right-0 top-[var(--line)] h-[5px] origin-left -translate-y-1/2 bg-electric"
          />

          <ol className="relative flex items-stretch">
            {timeline.map((entry, i) => {
              const above = i % 2 === 1; // from md up, cards alternate above and below the line
              const isNow = i === count - 1;
              return (
                <li key={entry.title} className="relative w-[calc(var(--card)_+_1.25rem)] shrink-0 md:w-[calc(var(--card)_*_1.02)]">
                  <span
                    ref={(el) => {
                      nodeRefs.current[i] = el;
                    }}
                    aria-hidden
                    className={`absolute left-[14px] top-[var(--line)] z-10 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink transition-colors duration-300 ${
                      i < passed ? "bg-electric" : "bg-bone"
                    }`}
                  >
                    {isNow && (
                      <span className="absolute inset-0 animate-ping rounded-full bg-electric motion-reduce:animate-none" />
                    )}
                    <span className="relative h-2 w-2 rounded-full bg-ink" />
                  </span>

                  {/* The year, in outline, on the side of the line where this slot has no card */}
                  {timeline.findIndex((e) => e.year === entry.year) === i && (
                    <span
                      aria-hidden
                      className={`pointer-events-none absolute left-0 font-display text-[clamp(4rem,15vh,10rem)] leading-[0.8] text-transparent [-webkit-text-stroke:2px_rgba(11,11,12,0.16)] bottom-[calc(100%_-_var(--line)_+_30px)] ${
                        above ? "md:bottom-auto md:top-[calc(var(--line)_+_30px)]" : ""
                      }`}
                    >
                      {entry.year}
                    </span>
                  )}

                  {/* Stem joining the node to its card */}
                  <span
                    aria-hidden
                    className={`absolute left-[14px] h-[30px] w-px bg-ink/30 top-[var(--line)] ${
                      above ? "md:top-auto md:bottom-[calc(100%_-_var(--line))]" : ""
                    }`}
                  />

                  <div
                    className={`absolute left-0 w-[var(--card)] top-[calc(var(--line)_+_30px)] ${
                      above ? "md:top-auto md:bottom-[calc(100%_-_var(--line)_+_30px)]" : ""
                    }`}
                  >
                    <Card entry={entry} trim />
                  </div>
                </li>
              );
            })}

            {/* The end of the line */}
            <li aria-hidden className="relative w-[max(30vw,300px)] shrink-0">
              <span className="absolute left-[14px] top-[var(--line)] z-10 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-ink bg-bone" />
              <div className="absolute bottom-[calc(100%_-_var(--line)_+_30px)] left-0">
                <p className="font-display text-[clamp(4rem,17vh,9rem)] uppercase leading-[0.85] tracking-[-0.04em]">Now</p>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60">
                  Building at {last.title}
                </p>
              </div>
            </li>
          </ol>
        </motion.div>
      </div>
    </section>
  );
}

/** Reduced motion or a very short screen: the same story as a plain vertical list. */
function VerticalTimeline() {
  return (
    <section
      id="experience"
      className="relative z-20 rounded-t-[2.5rem] bg-bone px-5 py-24 text-ink md:rounded-t-[4rem] md:px-10"
      style={dotGrid}
    >
      <RevealText
        text="Experience"
        className="mb-16 text-center font-display text-[14vw] uppercase leading-[0.85] tracking-[-0.03em] md:text-[9vw]"
      />
      <ol className="relative mx-auto max-w-3xl pl-10 md:pl-14">
        <span aria-hidden className="absolute bottom-0 left-[11px] top-0 w-px bg-ink/25 md:left-[15px]" />
        {timeline.map((entry) => (
          <li key={entry.title} className="relative mb-8">
            <span aria-hidden className="absolute -left-10 top-6 h-6 w-6 rounded-full border-2 border-ink bg-electric md:-left-14" />
            <Card entry={entry} trim={false} />
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Experience() {
  const reduced = useReducedMotion();
  const short = useMediaQuery("(max-height: 520px)");
  return reduced || short ? <VerticalTimeline /> : <HorizontalTimeline />;
}
