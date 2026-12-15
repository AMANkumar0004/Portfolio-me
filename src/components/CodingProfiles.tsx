import { Fragment, useRef, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { codingProfiles, type CodingProfile } from "../data";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useSectionProgress } from "../hooks/useSectionProgress";
import { RevealText } from "./ui/RevealText";

/** Each card starts piled in the middle and slides out to its own place as `progress` goes 0 to 1. */
function ProfileCard({
  profile,
  index,
  total,
  progress,
  wide,
}: {
  profile: CodingProfile;
  index: number;
  total: number;
  progress: MotionValue<number>;
  wide: boolean;
}) {
  const reduced = useReducedMotion();
  // How far this card is from the middle of the row (-1 left, 0 centre, 1 right).
  const side = (total - 1) / 2 - index;

  // Wide: the cards sit side by side, so each starts on top of the middle one.
  // Narrow: they sit one above the other, so each starts on top of the first.
  const fromX = wide ? side * 104 : 0;
  const fromY = wide ? 8 : index * -92;
  const x = useTransform(progress, [0, 1], [`${fromX}%`, "0%"]);
  const y = useTransform(progress, [0, 1], [`${fromY}%`, "0%"]);
  const rotate = useTransform(progress, [0, 1], [side * 7 || 4, side * -1.2]);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const spring = { stiffness: 150, damping: 18 };
  const rotateX = useSpring(useTransform(tiltY, [-0.5, 0.5], [7, -7]), spring);
  const rotateY = useSpring(useTransform(tiltX, [-0.5, 0.5], [-9, 9]), spring);

  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltX.set((e.clientX - rect.left) / rect.width - 0.5);
    tiltY.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const rest = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      style={reduced ? undefined : { x, y, rotate }}
      className="relative hover:z-30"
    >
      <motion.a
        href={profile.profileUrl}
        target="_blank"
        rel="noreferrer"
        onPointerMove={tilt}
        onPointerLeave={rest}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        className="group flex flex-col rounded-[2rem] border border-bone/20 bg-ink p-5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] transition-colors hover:border-electric"
      >
        <span className="flex items-center justify-between gap-4">
          <span className="font-display text-2xl tracking-tight">{profile.title}</span>
          <ArrowUpRight className="h-6 w-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
        </span>
        <span className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-bone/55">@{profile.username}</span>
        {profile.previewSrc && (
          <img
            src={profile.previewSrc}
            {...profile.previewSize}
            alt={`${profile.title} stats for ${profile.username}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="mt-6 w-full rounded-2xl"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}
      </motion.a>
    </motion.div>
  );
}

export function CodingProfiles() {
  const grid = useRef<HTMLDivElement>(null);
  const progress = useSectionProgress(grid, "enter");
  const wide = useMediaQuery("(min-width: 768px)");

  return (
    <section id="profiles" className="relative z-20 overflow-hidden bg-ink px-5 pt-24 pb-40 md:px-10">
      {/* halftone dots, fading out towards the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(239,234,224,0.2) 1.6px, transparent 1.8px)",
          backgroundSize: "22px 22px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 55%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 55%, black 20%, transparent 75%)",
        }}
      />

      <RevealText
        text="Practice."
        className="relative mb-16 text-center font-display text-[14vw] uppercase leading-[0.85] tracking-[-0.03em] md:text-[9vw]"
      />

      <div ref={grid} className="relative mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
        {codingProfiles.map((profile, index) => (
          <Fragment key={profile.title}>
            <ProfileCard profile={profile} index={index} total={codingProfiles.length} progress={progress} wide={wide} />
          </Fragment>
        ))}
      </div>
    </section>
  );
}
