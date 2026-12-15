import { useEffect, useRef } from "react";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only run on desktop
    if (!window.matchMedia("(min-width: 768px) and (pointer: fine)").matches) return;

    let mx = -200, my = -200;
    let rx = -200, ry = -200;
    let raf: number;

    const move = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;

      const dot = dotRef.current;
      if (dot) {
        dot.style.transform = `translate(${mx - 3}px, ${my - 3}px)`;
      }

      const t = e.target as HTMLElement;
      const hovering =
        t.tagName === "A" ||
        t.tagName === "BUTTON" ||
        !!t.closest("a") ||
        !!t.closest("button");

      const ring = ringRef.current;
      if (ring) {
        if (hovering) {
          ring.style.width = "48px";
          ring.style.height = "48px";
          ring.style.borderColor = "#2F5BFF";
          ring.style.backgroundColor = "rgba(47,91,255,0.1)";
          ring.style.rotate = "45deg";
        } else {
          ring.style.width = "32px";
          ring.style.height = "32px";
          ring.style.borderColor = "rgba(239,234,224,0.6)";
          ring.style.backgroundColor = "transparent";
          ring.style.rotate = "0deg";
        }
      }
    };

    const loop = () => {
      rx += (mx - rx) * 0.1;
      ry += (my - ry) * 0.1;
      const ring = ringRef.current;
      if (ring) {
        ring.style.transform = `translate(${rx - 16}px, ${ry - 16}px)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", move);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hidden pointer-fine:md:block">
      <div
        ref={dotRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          transform: "translate(-100px, -100px)",
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          background: "#2F5BFF",
          pointerEvents: "none",
          zIndex: 2147483647,
          willChange: "transform",
          mixBlendMode: "difference",
        }}
      />
      <div
        ref={ringRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "32px",
          height: "32px",
          border: "1.5px solid rgba(239,234,224,0.6)",
          borderRadius: "2px",
          pointerEvents: "none",
          zIndex: 2147483647,
          willChange: "transform",
          transition:
            "width 0.15s ease, height 0.15s ease, border-color 0.15s ease, background-color 0.15s ease, rotate 0.15s ease",
        }}
      />
    </div>
  );
}