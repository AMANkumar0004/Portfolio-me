import { motion, useScroll, useTransform } from "motion/react";
import { About } from "./About";
import { DotField } from "./dots/DotField";
import { Hero } from "./Hero";

/** The dot portrait belongs to the hero only: it fades out as you scroll into About. */
export function Intro() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);

  return (
    <div className="relative">
      <motion.div style={{ opacity }} className="pointer-events-none sticky top-0 z-10 h-[100svh] min-h-[600px]">
        <DotField />
      </motion.div>
      <div style={{ marginTop: "calc(-1 * max(100svh, 600px))" }}>
        <Hero />
        <About />
      </div>
    </div>
  );
}
