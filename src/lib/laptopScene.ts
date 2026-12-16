// The 3D laptop in the project showcase: aluminium unibody, real keycaps and a lit screen.
// World units are CSS pixels at z = 0; the hinge sits at the laptop group's origin.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";

const LAPTOP_W = 960;
const LAPTOP_H = 612; // lid height

const D = 620; // base depth
const T = 22; // base thickness
const SCREEN_W = 930;
const SCREEN_H = SCREEN_W / 1.6;
const PERSPECTIVE = 2600; // camera distance in CSS px
const OPEN_ANGLE = -8; // the open lid leans back slightly

export type LaptopState = {
  lid: number; // -90 closed, 0 open
  tilt: number; // negative looks down on the deck
  rise: number; // 0..1, from the closed pose to the showcase pose
  screenOn: number;
  fit: number;
  index: number;
};

export type ScreenRect = { left: number; top: number; width: number; height: number };

// Keyboard: [legend, width in key units]
const KEY_U = 56;
type Row = { h: number; keys: [string, number][] };
const row = (h: number, spec: string, wide: Record<number, number> = {}): Row => ({
  h,
  keys: spec.split(" ").map((label, i) => [label === "_" ? "" : label, wide[i] ?? 1]),
});
const ROWS: Row[] = [
  row(30, "esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 _", { 0: 1.5 }),
  row(52, "` 1 2 3 4 5 6 7 8 9 0 - = delete", { 13: 1.5 }),
  row(52, "tab Q W E R T Y U I O P [ ] \\", { 0: 1.5 }),
  row(52, "caps A S D F G H J K L ; ' return", { 0: 1.75, 12: 1.75 }),
  row(52, "shift Z X C V B N M , . / shift", { 0: 2.25, 11: 2.25 }),
  row(52, "fn control option command _ command option ◀ ▼ ▶", { 3: 1.25, 4: 5, 5: 1.25 }),
];
const KEYS_W = 14.5 * KEY_U;
const KEYS_D = ROWS.reduce((sum, r) => sum + r.h, 0);
const KEYS_Z = 42; // back edge of the keyboard

function roundedRect(w: number, h: number, r: number) {
  const x = w / 2;
  const y = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - r);
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-x + r, y);
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + r);
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** A rounded slab in the XY plane, centred, with softly bevelled edges. */
function slab(w: number, h: number, depth: number, radius: number, bevel: number) {
  const geometry = new THREE.ExtrudeGeometry(roundedRect(w, h, radius), {
    depth: depth - bevel * 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 4,
    curveSegments: 20,
  });
  geometry.translate(0, 0, -depth / 2 + bevel);
  return geometry;
}

function canvas(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  return el;
}

const legendArt = () =>
  canvas(KEYS_W * 3, KEYS_D * 3, (ctx) => {
    ctx.scale(3, 3);
    ctx.fillStyle = "#e9ebf0";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let y = 0;
    for (const { h, keys } of ROWS) {
      let x = 0;
      for (const [label, units] of keys) {
        const size = label.length === 1 ? 17 : h < 40 ? 9 : 11;
        ctx.font = `500 ${size}px 'Plus Jakarta Sans', sans-serif`;
        ctx.fillText(label, x + (units * KEY_U) / 2, y + h / 2);
        x += units * KEY_U;
      }
      y += h;
    }
  });

const grilleArt = () =>
  canvas(64, 640, (ctx) => {
    ctx.fillStyle = "#24262b";
    for (let y = 8; y < 640; y += 12) {
      for (let x = 8; x < 64; x += 12) {
        ctx.beginPath();
        ctx.arc(x + ((y / 12) % 2) * 3, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

const shadowArt = () =>
  canvas(256, 256, (ctx) => {
    ctx.filter = "blur(18px)";
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fillRect(40, 40, 176, 176);
  });

const glareArt = () =>
  canvas(512, 320, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 300, 320);
    g.addColorStop(0, "rgba(255,255,255,0.10)");
    g.addColorStop(0.45, "rgba(255,255,255,0.02)");
    g.addColorStop(0.46, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 320);
  });

/** Average colour of a screenshot, for the light the screen throws on the keys. */
function average(image: HTMLImageElement) {
  const el = canvas(1, 1, (ctx) => ctx.drawImage(image, 0, 0, 1, 1));
  const [r, g, b] = el.getContext("2d")!.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}

export function createLaptop(
  element: HTMLCanvasElement,
  images: string[],
  getState: () => LaptopState,
  onScreenRect: (rect: ScreenRect | null) => void,
) {
  const renderer = new THREE.WebGLRenderer({ canvas: element, alpha: true, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 100, 20000);
  camera.position.z = PERSPECTIVE;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();

  RectAreaLightUniformsLib.init();
  const key = new THREE.DirectionalLight(0xfff2e4, 1.5);
  key.position.set(-0.6, 1, 0.7);
  const rim = new THREE.DirectionalLight(0x6f8cff, 1.8);
  rim.position.set(1, 0.35, -0.4);
  const bounce = new THREE.DirectionalLight(0x2f5bff, 0.9); // the blue glow of the section below
  bounce.position.set(0, -1, 0.5);
  scene.add(key, rim, bounce);

  const textures: THREE.Texture[] = [];
  const texture = (source: HTMLCanvasElement | HTMLImageElement) => {
    const t = new THREE.Texture(source);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.needsUpdate = true;
    textures.push(t);
    return t;
  };

  const aluminium = new THREE.MeshStandardMaterial({ color: 0xaeb4be, metalness: 0.92, roughness: 0.34 });
  const trackpad = new THREE.MeshStandardMaterial({ color: 0xa4a9b3, metalness: 0.9, roughness: 0.24 });
  const black = new THREE.MeshStandardMaterial({ color: 0x08090b, metalness: 0.2, roughness: 0.55 });
  const keycap = new THREE.MeshStandardMaterial({ color: 0x141519, metalness: 0.1, roughness: 0.48 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x030304, roughness: 0.08, clearcoat: 1 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xf2f4f8, metalness: 1, roughness: 0.08 });

  const add = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    flat = false,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (flat) mesh.rotation.x = -Math.PI / 2;
    parent.add(mesh);
    return mesh;
  };
  const decal = (map: THREE.Texture) =>
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });

  const laptop = new THREE.Group();
  scene.add(laptop);

  // ---- base (top surface at y = 0, back edge at z = 0)
  add(laptop, slab(LAPTOP_W, D, T, 34, 5), aluminium, 0, -T / 2, D / 2, true);
  add(laptop, slab(KEYS_W + 16, KEYS_D + 16, 1, 12, 0.3), black, 0, 0.2, KEYS_Z + KEYS_D / 2, true);

  const caps = new Map<string, THREE.BufferGeometry>();
  let z = KEYS_Z;
  for (const { h, keys } of ROWS) {
    let x = -KEYS_W / 2;
    for (const [, units] of keys) {
      const w = units * KEY_U;
      const id = `${w}x${h}`;
      if (!caps.has(id)) caps.set(id, new RoundedBoxGeometry(w - 6, 6, h - 6, 3, 2.6));
      add(laptop, caps.get(id)!, keycap, x + w / 2, 2.4, z + h / 2);
      x += w;
    }
    z += h;
  }
  const legends = decal(texture(legendArt()));
  add(laptop, new THREE.PlaneGeometry(KEYS_W, KEYS_D), legends, 0, 5.8, KEYS_Z + KEYS_D / 2, true);

  const padZ = KEYS_Z + KEYS_D + 130;
  add(laptop, slab(380, 214, 1, 16, 0.3), black, 0, 0.1, padZ, true);
  add(laptop, slab(376, 210, 1.4, 15, 0.5), trackpad, 0, 0.5, padZ, true);

  const grille = decal(texture(grilleArt()));
  for (const side of [-1, 1]) {
    add(laptop, new THREE.PlaneGeometry(36, KEYS_D - 10), grille, side * 444, 0.4, KEYS_Z + KEYS_D / 2, true);
  }
  add(laptop, new RoundedBoxGeometry(150, 9, 6, 2, 2.5), black, 0, -4, D - 2); // thumb notch
  for (const [side, at, length] of [[-1, 90, 34], [-1, 140, 34], [-1, 195, 18], [1, 110, 34]]) {
    add(laptop, new RoundedBoxGeometry(3, 8, length, 2, 1.4), black, (side * LAPTOP_W) / 2, -T / 2, at);
  }
  add(laptop, new THREE.CylinderGeometry(9, 9, 760, 32), black, 0, -1, 4).rotation.z = Math.PI / 2;

  const shadow = decal(texture(shadowArt()));
  add(laptop, new THREE.PlaneGeometry(LAPTOP_W * 1.4, D * 1.45), shadow, 0, -T - 8, D / 2, true);

  // ---- lid: built upright, screen facing +z, hinged along its bottom edge
  const lid = new THREE.Group();
  lid.position.set(0, 7, 7);
  laptop.add(lid);
  const mid = LAPTOP_H / 2;
  add(lid, slab(LAPTOP_W, LAPTOP_H, 12, 30, 4), aluminium, 0, mid, -6);
  add(lid, slab(LAPTOP_W - 10, LAPTOP_H - 10, 1.2, 26, 0.4), glass, 0, mid, 0.4);
  add(lid, new THREE.CircleGeometry(4, 24), new THREE.MeshStandardMaterial({ color: 0x1c2b4d, roughness: 0.1, metalness: 0.8 }), 0, LAPTOP_H - 10.5, 1.2);

  const logo = canvas(256, 256, (ctx) => {
    ctx.fillStyle = "#fff";
    ctx.font = "800 150px 'Bricolage Grotesque', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("AK", 128, 136);
  });
  const mark = chrome.clone();
  mark.alphaMap = texture(logo);
  mark.alphaMap.colorSpace = THREE.NoColorSpace;
  mark.transparent = true;
  // turned so it reads the right way up while the lid is shut
  add(lid, new THREE.PlaneGeometry(130, 130), mark, 0, mid, -12.3).rotation.set(Math.PI, 0, 0);

  const screenY = mid + 2;
  const screenGeometry = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H);
  const panel = () => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, color: 0x000000 });
  const under = panel();
  const over = panel();
  add(lid, screenGeometry, under, 0, screenY, 1.3).renderOrder = 1;
  add(lid, screenGeometry, over, 0, screenY, 1.4).renderOrder = 2;
  const flash = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  add(lid, screenGeometry, flash, 0, screenY, 1.5).renderOrder = 3;
  add(lid, screenGeometry, decal(texture(glareArt())), 0, screenY, 1.6).renderOrder = 4;

  const spill = new THREE.RectAreaLight(0xffffff, 0, SCREEN_W, SCREEN_H);
  spill.position.set(0, screenY, 3);
  spill.rotation.y = Math.PI; // rect lights shine down their -z
  lid.add(spill);

  // ---- screenshots, cover-fitted from the top
  let dirty = true;
  let disposed = false;
  const shots: ({ map: THREE.Texture; glow: THREE.Color } | undefined)[] = [];
  images.forEach((src, i) => {
    const image = new Image();
    image.src = src;
    image
      .decode()
      .then(() => {
        if (disposed) return;
        const map = texture(image);
        const aspect = image.naturalWidth / image.naturalHeight;
        if (aspect > 1.6) {
          map.repeat.set(1.6 / aspect, 1);
          map.offset.x = (1 - map.repeat.x) / 2;
        } else {
          map.repeat.set(1, aspect / 1.6);
          map.offset.y = 1 - map.repeat.y;
        }
        shots[i] = { map, glow: average(image) };
        dirty = true;
      })
      .catch(() => console.warn(`Screenshot failed to load: ${src}`));
  });
  document.fonts.ready.then(() => {
    if (disposed) return;
    // redraw the legends now that the web font is in
    legends.map!.image = legendArt();
    legends.map!.needsUpdate = true;
    dirty = true;
  });

  // ---- sizing
  let cw = 1;
  let ch = 1;
  const resize = () => {
    cw = element.clientWidth || 1;
    ch = element.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(ch / 2 / PERSPECTIVE));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(); // needed to project the screen before the first render
    dirty = true;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  resize();

  // ---- loop: only renders when something changed
  let visible = false;
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    dirty = true;
  });
  seen.observe(element);

  const corner = new THREE.Vector3();
  const screenRect = (): ScreenRect => {
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        corner.set((sx * SCREEN_W) / 2, screenY + (sy * SCREEN_H) / 2, 1.5);
        lid.localToWorld(corner).project(camera);
        const x = ((corner.x + 1) / 2) * cw;
        const y = ((1 - corner.y) / 2) * ch;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    return { left, top, width: right - left, height: bottom - top };
  };

  let shown = -1;
  let fade = 1;
  let last = performance.now();
  let previous = "";
  let raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;

    const state = getState();
    const shot = shots[state.index];
    if (state.index !== shown && shot) {
      under.map = over.map;
      under.needsUpdate = true;
      over.map = shot.map;
      over.needsUpdate = true;
      fade = shown < 0 ? 1 : 0;
      shown = state.index;
      dirty = true;
    }

    const signature = `${state.lid}|${state.tilt}|${state.rise}|${state.screenOn}|${state.fit}`;
    if (!dirty && fade >= 1 && signature === previous) return;
    previous = signature;
    dirty = false;
    fade = Math.min(1, fade + dt / 0.6);

    const scale = state.fit * (0.86 + 0.14 * state.rise);
    laptop.scale.setScalar(scale);
    laptop.position.y = -(-0.32 + state.rise * 0.82) * 600 * state.fit;
    laptop.rotation.x = THREE.MathUtils.degToRad(-state.tilt);
    const open = 1 + state.lid / 90; // 0 closed, 1 open
    lid.rotation.x = THREE.MathUtils.degToRad(90 + (OPEN_ANGLE - 90) * open);

    const eased = 1 - (1 - fade) ** 3;
    const on = state.screenOn;
    over.opacity = eased;
    over.color.setScalar(over.map ? on : 0);
    under.color.setScalar(under.map ? on : 0);
    flash.opacity = fade < 1 ? 0.35 * (1 - eased) * on : 0;
    if (shot) spill.color.lerp(shot.glow, fade);
    spill.intensity = 2.2 * on;
    // a shut laptop hides the keys
    legends.visible = open > 0.02;

    scene.updateMatrixWorld();
    onScreenRect(open > 0.98 ? screenRect() : null);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    seen.disconnect();
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      (object.material as THREE.Material).dispose();
    });
    textures.forEach((t) => t.dispose());
    environment.dispose();
    renderer.dispose();
  };
}
