import { About } from "./About";
import { DotField } from "./dots/DotField";
import { Hero } from "./Hero";

/** Hero and About share one pinned dot canvas, so the portrait can re-form as you scroll. */
export function Intro() {
  return (
    <div className="relative">
      <div className="pointer-events-none sticky top-0 z-10 h-[100svh] min-h-[600px]">
        <DotField morphTargetId="about" />
      </div>
      <div style={{ marginTop: "calc(-1 * max(100svh, 600px))" }}>
        <Hero />
        <About />
      </div>
    </div>
  );
}
