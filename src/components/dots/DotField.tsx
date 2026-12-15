import { useEffect, useRef, useState } from "react";
import { portraitSource, sampleDots, SHAPES, STRIDE, textSource, type Source } from "./sample";

const VERTEX = `
attribute vec3 aTarget;
attribute float aSize;
attribute float aTone;
attribute float aSeed;
attribute vec2 aScatter;
attribute vec3 aShape0;
attribute vec3 aShape1;
attribute vec3 aShape2;
attribute vec3 aShape3;
attribute vec3 aShape4;

uniform vec2 uStage;
uniform float uDpr;
uniform float uTime;
uniform float uIntro;
uniform vec2 uMouse;
uniform vec2 uTilt;
uniform float uMorph;
uniform float uShape;

varying float vTone;
varying float vSeed;

vec3 shape(float k) {
  if (k < 0.5) return aShape0;
  if (k < 1.5) return aShape1;
  if (k < 2.5) return aShape2;
  if (k < 3.5) return aShape3;
  return aShape4;
}

void main() {
  float t = clamp(uIntro * 1.6 - aSeed * 0.6, 0.0, 1.0);
  t = 1.0 - pow(1.0 - t, 3.0);

  vec3 p = mix(vec3(aScatter, 0.0), aTarget, t);

  // travel to the second figure, bursting outwards on the way
  float m = clamp(uMorph * 1.5 - aSeed * 0.5, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  // each dot slides straight to its place in the next shape
  float k = floor(uShape);
  float f = smoothstep(0.25, 0.75, uShape - k);
  vec3 target = mix(shape(k), shape(min(k + 1.0, 4.0)), f);
  p = mix(p, vec3(target.xy, 0.0), m);
  p.xy += aScatter * 0.04 * sin(m * 3.14159);
  p.x += sin(uTime * 0.9 + aSeed * 40.0) * 1.1;
  p.y += cos(uTime * 0.7 + aSeed * 70.0) * 1.1;

  // turn towards the pointer
  float cy = cos(uTilt.x), sy = sin(uTilt.x);
  float cx = cos(uTilt.y), sx = sin(uTilt.y);
  p.xz = vec2(p.x * cy + p.z * sy, p.z * cy - p.x * sy);
  p.yz = vec2(p.y * cx + p.z * sx, p.z * cx - p.y * sx);
  float perspective = 1200.0 / (1200.0 - p.z);
  vec2 pos = p.xy * perspective;

  // push dots away from the pointer
  vec2 away = pos - uMouse;
  float dist = length(away);
  float force = smoothstep(90.0, 0.0, dist);
  pos += away / max(dist, 0.001) * force * 28.0;

  gl_Position = vec4(pos.x / (uStage.x * 0.5), -pos.y / (uStage.y * 0.5), 0.0, 1.0);
  gl_PointSize = mix(aSize, target.z, m) * perspective * uDpr;
  // A zero-size point is still drawn as one pixel, which left a haze of stray dots, so park it off screen.
  if (gl_PointSize < 0.75) gl_Position = vec4(9.0, 9.0, 0.0, 1.0);
  vTone = mix(aTone, 0.9, m);
  vSeed = aSeed;
}
`;

const FRAGMENT = `
precision mediump float;
varying float vTone;
varying float vSeed;

uniform vec3 uShadow;
uniform vec3 uLight;
uniform vec3 uAccent;
uniform float uAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float alpha = smoothstep(0.5, 0.34, d);
  if (alpha <= 0.0) discard;

  vec3 colour = mix(uShadow, uLight, smoothstep(0.1, 0.85, vTone));
  if (vSeed > 0.93) colour = uAccent;
  alpha *= uAlpha;

  gl_FragColor = vec4(colour * alpha, alpha);
}
`;

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  return program;
}

/** Coding signs and commands the hero dots turn into while About is pinned. */
const SHAPE_TEXT = ["</>", "git commit", "{ aman }", "npm run dev", "git push"];

type Props = {
  /** Photo to draw. The monogram is used until the file exists. */
  src?: string;
  monogram?: string;
  /** Draw this word instead of a photo. */
  word?: string;
  /** The dots re-form into `morphTo` as this element scrolls into view. */
  morphTargetId?: string;
  /** The shapes the dots pass through, one after another, while the target is pinned. */
  shapes?: string[];
  /** Dark dots, for light backgrounds. */
  dark?: boolean;
  /** Fill the whole box instead of standing in the hero layout. */
  stage?: boolean;
};

export function DotField({
  src = "/portrait.png",
  monogram = "AK",
  word,
  morphTargetId,
  shapes = SHAPE_TEXT,
  dark = false,
  stage = false,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    const program = gl && createProgram(gl);
    if (!gl || !program) {
      setFailed(true);
      return;
    }

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const buffer = gl.createBuffer();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const attributes: [string, number, number][] = [
      ["aTarget", 3, 0],
      ["aSize", 1, 3],
      ["aTone", 1, 4],
      ["aSeed", 1, 5],
      ["aScatter", 2, 6],
      ...Array.from({ length: SHAPES }, (_, k): [string, number, number] => [`aShape${k}`, 3, 8 + k * 3]),
    ];
    for (const [name, size, offset] of attributes) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
    }

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uStage = uniform("uStage");
    const uDpr = uniform("uDpr");
    const uTime = uniform("uTime");
    const uIntro = uniform("uIntro");
    const uMouse = uniform("uMouse");
    const uTilt = uniform("uTilt");
    const uMorph = uniform("uMorph");
    const uShape = uniform("uShape");
    const uAlpha = uniform("uAlpha");

    const ink = [0.043, 0.043, 0.047] as const;
    gl.uniform3f(uniform("uShadow"), ...(dark ? ([0.1, 0.2, 0.6] as const) : ([0.36, 0.37, 0.34] as const)));
    gl.uniform3f(uniform("uLight"), ...(dark ? ink : ([0.937, 0.918, 0.878] as const)));
    gl.uniform3f(uniform("uAccent"), ...(dark ? ink : ([0.184, 0.357, 1] as const)));

    const target = morphTargetId ? document.getElementById(morphTargetId) : null;
    let shapeSources: Source[] = [];

    let source: Source | null = null;
    let count = 0;
    let width = 0;
    let height = 0;
    let frame = 0;
    let start = 0;
    let visible = true;
    let disposed = false;
    const pointer = { x: -9999, y: -9999 };
    const tilt = { x: 0, y: 0 };

    const draw = (now: number) => {
      if (!start) start = now;
      const seconds = (now - start) / 1000;
      const rect = canvas.getBoundingClientRect();
      const mx = pointer.x - rect.left - width / 2;
      const my = pointer.y - rect.top - height / 2;
      const tracking = pointer.x > -9999;
      tilt.x += ((tracking ? (mx / width) * 0.45 : 0) - tilt.x) * 0.06;
      tilt.y += ((tracking ? (my / height) * 0.25 : 0) - tilt.y) * 0.06;

      // 0 while the target is below the screen, 1 once its top reaches the top.
      let morph = 0;
      let shape = 0;
      if (target) {
        const top = target.getBoundingClientRect().top;
        morph = Math.min(1, Math.max(0, 1 - top / window.innerHeight));
        // Once the target is pinned, scrolling through it steps from shape to shape.
        const pinned = Math.min(1, Math.max(0, -top / Math.max(1, target.offsetHeight - window.innerHeight)));
        shape = Math.min(1, Math.max(0, (pinned - 0.15) / 0.8)) * (shapeSources.length - 1);
        if (still) {
          morph = Math.round(morph);
          shape = Math.round(shape);
        }
      }
      gl.uniform1f(uShape, shape);
      // On phones the second figure sits behind the text, so it fades back.
      gl.uniform1f(uMorph, morph);
      gl.uniform1f(uAlpha, width < 768 ? 1 - morph * 0.88 : 1);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, still ? 0 : seconds);
      gl.uniform1f(uIntro, still ? 1 : Math.min(1, seconds / 2.2));
      gl.uniform2f(uMouse, tracking ? mx : -9999, tracking ? my : -9999);
      gl.uniform2f(uTilt, tilt.x, tilt.y);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    // Only animate while the canvas is on screen.
    const run = () => {
      cancelAnimationFrame(frame);
      if (!source || !visible) return;
      frame = requestAnimationFrame(still ? draw : loop);
    };

    const build = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uStage, width, height);
      gl.uniform1f(uDpr, dpr);
      if (!source) return;
      const dots = sampleDots(source, width, height, shapeSources, stage);
      count = dots.length / STRIDE;
      gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW);
      run();
    };

    Promise.all([
      word ? textSource(word) : portraitSource(src, monogram),
      target ? Promise.all(shapes.map((shape) => textSource(shape, true))) : [],
    ]).then(([loaded, drawn]) => {
      if (disposed) return;
      source = loaded;
      shapeSources = drawn;
      build();
    });

    // Without the animation loop, scrolling still has to redraw.
    const redraw = () => run();
    if (still && target) window.addEventListener("scroll", redraw, { passive: true });

    let resizeTimer = 0;
    const resize = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 150);
    });
    resize.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    intersection.observe(canvas);

    const move = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const leave = () => {
      pointer.x = pointer.y = -9999;
    };
    if (!still) {
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", leave);
      document.documentElement.addEventListener("pointerleave", leave);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(resizeTimer);
      resize.disconnect();
      intersection.disconnect();
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [src, monogram, word, morphTargetId, shapes, dark, stage]);

  if (failed) {
    return (
      <div
        aria-hidden
        className={`flex h-full items-center justify-center font-display text-[20vw] ${dark ? "text-ink/30" : "text-bone/20"}`}
      >
        {word ?? monogram}
      </div>
    );
  }

  return <canvas ref={canvasRef} aria-hidden className="block h-full w-full" />;
}
