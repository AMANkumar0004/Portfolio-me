// The 3D ID card: a PVC card on a metal swivel hook, hanging from a two-strap woven lanyard.
// World units are CSS pixels (at z = 0). Physics runs in screen coordinates (y down).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CARD_H, CARD_W, drawBack, drawFront, drawStrap, loadAssets } from "./badgeArt";

// Layout, unscaled px
const SLOT = 18; // slot centre below the card's top edge
const ANCHOR_X = 46; // half distance between the two strap anchors
const ANCHOR_Y = -60; // anchors sit above the screen
const JOINT_Y = 200; // where the straps meet
const HOOK = 62; // strap joint to card slot
const BOTTOM = 342; // card slot to the lower physics point
const STRAP_W = 26;
const TOTAL_H = 650;
const SEGMENTS = 10;
const SAMPLES = 48; // ribbon resolution per strap

// Physics
const G = 3000; // gravity, px/s²
const STEP = 1 / 240;
const ITERATIONS = 24;

type Point = { x: number; y: number; ox: number; oy: number; w: number }; // w = inverse mass

const point = (w: number): Point => ({ x: 0, y: 0, ox: 0, oy: 0, w });

/** Pull two points to `length` apart. Ropes (slack = true) only resist stretching. */
function link(a: Point, b: Point, length: number, slack = false) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1e-6;
  if (slack && d <= length) return;
  const k = (d - length) / d / (a.w + b.w || 1);
  a.x += dx * k * a.w;
  a.y += dy * k * a.w;
  b.x -= dx * k * b.w;
  b.y -= dy * k * b.w;
}

function cardShape(inset: number) {
  const w = CARD_W / 2 - inset;
  const h = CARD_H / 2 - inset;
  const r = 16 - inset;
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(w, h - r);
  shape.absarc(w - r, h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-w + r, h);
  shape.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-w, -h + r);
  shape.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5, false);

  const slot = new THREE.Path();
  const y = CARD_H / 2 - SLOT;
  const half = 22;
  const rad = 5 + inset;
  slot.moveTo(-half, y - rad);
  slot.absarc(-half, y, rad, -Math.PI / 2, Math.PI / 2, true);
  slot.lineTo(half, y + rad);
  slot.absarc(half, y, rad, Math.PI / 2, -Math.PI / 2, true);
  shape.holes.push(slot);
  return shape;
}

/** A printed face: the card outline with UVs spanning the artwork. */
function faceGeometry() {
  const geometry = new THREE.ShapeGeometry(cardShape(1.2), 16);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / CARD_W + 0.5, pos.getY(i) / CARD_H + 0.5);
  }
  return geometry;
}

/** A strap ribbon: three vertices across (slightly crowned), rebuilt from the rope every frame. */
function ribbon(material: THREE.Material) {
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(SAMPLES * 9), 3);
  const uv = new THREE.BufferAttribute(new Float32Array(SAMPLES * 6), 2);
  position.setUsage(THREE.DynamicDrawUsage);
  uv.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  geometry.setAttribute("uv", uv);
  const index: number[] = [];
  for (let i = 0; i < SAMPLES - 1; i++) {
    for (let j = 0; j < 2; j++) {
      const a = i * 3 + j;
      index.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
    }
  }
  geometry.setIndex(index);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
}

export async function createBadge(canvas: HTMLCanvasElement, reduced: boolean) {
  const portrait = await loadAssets();

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 10, 20000);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 1.3);
  key.position.set(-0.5, 0.7, 1);
  const rim = new THREE.DirectionalLight(0x8fa6ff, 1.4);
  rim.position.set(1, 0.2, 0.25);
  scene.add(key, rim);

  const texture = (source: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(source);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };

  // ---- card
  const print = (map: THREE.Texture) =>
    new THREE.MeshPhysicalMaterial({
      map,
      // Mostly self-lit so the print stays readable at any tilt; the rest still catches the light.
      color: 0x4a4a4a,
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: 0.68,
      roughness: 0.6,
      clearcoat: 0.3,
      clearcoatRoughness: 0.2,
    });
  const frontMap = texture(drawFront(portrait));
  const backMap = texture(drawBack());

  const card = new THREE.Group(); // origin at the slot
  const panel = new THREE.Group();
  panel.position.y = -(CARD_H / 2 - SLOT);
  card.add(panel);

  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(cardShape(0), {
      depth: 3,
      bevelThickness: 1,
      bevelSize: 1,
      bevelOffset: -1,
      bevelSegments: 3,
      curveSegments: 16,
    }),
    new THREE.MeshPhysicalMaterial({ color: 0xdedfe2, roughness: 0.3, clearcoat: 1 })
  );
  body.position.z = -1.5;
  const front = new THREE.Mesh(faceGeometry(), print(frontMap));
  front.position.z = 2.6;
  const back = new THREE.Mesh(faceGeometry(), print(backMap));
  back.position.z = -2.6;
  back.rotation.y = Math.PI;
  panel.add(body, front, back);

  // ---- metal hardware
  const steel = new THREE.MeshStandardMaterial({ color: 0xd9dde3, metalness: 1, roughness: 0.22 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x8b919b, metalness: 1, roughness: 0.38 });
  const part = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, y: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    parent.add(mesh);
    return mesh;
  };

  const loop = part(card, new THREE.TorusGeometry(11, 2.6, 16, 40), steel, 9); // passes through the slot
  loop.rotation.y = Math.PI / 2;

  const hardware = new THREE.Group(); // origin at the strap joint, pointing down to the slot
  part(hardware, new RoundedBoxGeometry(34, 22, 12, 4, 3), steel, -7);
  part(hardware, new RoundedBoxGeometry(36, 4, 13, 2, 1.5), darkSteel, -10);
  part(hardware, new THREE.TorusGeometry(8, 2.4, 16, 40), darkSteel, -23);
  part(hardware, new THREE.CylinderGeometry(6.5, 6.5, 12, 32), steel, -35);
  part(hardware, new THREE.CylinderGeometry(8, 8, 3, 32), darkSteel, -35);
  part(hardware, new THREE.CylinderGeometry(3.2, 3.2, 12, 24), steel, -45);

  // ---- straps
  const strapMap = texture(drawStrap());
  strapMap.wrapS = THREE.RepeatWrapping;
  const fabric = new THREE.MeshStandardMaterial({
    map: strapMap,
    bumpMap: strapMap,
    bumpScale: 0.6,
    color: 0xb4bccd,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const straps = [ribbon(fabric), ribbon(fabric)];
  scene.add(card, hardware, ...straps);

  // ---- physics state
  const joint = point(0.6);
  const slot = point(0.3);
  const foot = point(0.3);
  const ropes = [0, 1].map(() => [
    point(0),
    ...Array.from({ length: SEGMENTS - 1 }, () => point(1)),
    joint,
  ]);
  const free = [...ropes[0].slice(1, -1), ...ropes[1].slice(1, -1), joint, slot, foot];

  let vw = 0;
  let vh = 0;
  let s = 1;
  let pivotX = 0;
  let strapLength = 0;
  let drop = 0;
  let dropV = 0;
  let yaw = 0;
  let yawV = 0;

  const place = (p: Point, x: number, y: number) => {
    p.x = p.ox = x;
    p.y = p.oy = y;
  };

  /** Hang everything at rest, lifted by `offset` px, with a sideways nudge. */
  const reset = (offset: number, nudge: number) => {
    drop = offset;
    dropV = 0;
    const jy = JOINT_Y * s + drop;
    ropes.forEach((rope, side) => {
      const ax = pivotX + (side ? 1 : -1) * ANCHOR_X * s;
      const ay = ANCHOR_Y * s + drop;
      rope.forEach((p, i) => {
        const t = i / SEGMENTS;
        place(p, ax + (pivotX - ax) * t, ay + (jy - ay) * t);
      });
    });
    place(slot, pivotX, jy + HOOK * s);
    place(foot, pivotX, jy + (HOOK + BOTTOM) * s);
    foot.ox -= nudge;
    yaw = nudge ? 0.9 : 0;
    yawV = 0;
  };

  const resize = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    const mobile = vw < 768;
    s = Math.min(mobile ? 0.56 : 1, (vh - 16) / TOTAL_H);
    pivotX = vw - (mobile ? 6 : Math.min(170, vw * 0.1)) - (CARD_W * s) / 2;
    strapLength = Math.hypot(ANCHOR_X, JOINT_Y - ANCHOR_Y) * s;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    // distance at which one world unit on z = 0 is exactly one CSS pixel
    camera.position.z = vh / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.updateProjectionMatrix();
    card.scale.setScalar(s);
    hardware.scale.setScalar(s);
    reset(0, 0);
  };

  // ---- dragging
  const pointer = { x: 0, y: 0 };
  let grab: null | { u: number; v: number } = null;

  const axis = () => {
    const dx = foot.x - slot.x;
    const dy = foot.y - slot.y;
    const d = Math.hypot(dx, dy) || 1;
    return { x: dx / d, y: dy / d };
  };

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hit = (x: number, y: number) => {
    ndc.set((x / vw) * 2 - 1, 1 - (y / vh) * 2);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObject(card, true).length > 0;
  };

  let shown = false;
  let hovering = false;
  const setCursor = (value: string) => (document.body.style.cursor = value);

  const onDown = (e: PointerEvent) => {
    if (!shown || e.button !== 0 || (e.target as Element).closest?.("a, button")) return;
    if (!hit(e.clientX, e.clientY)) return;
    e.preventDefault();
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    const d = axis();
    const rx = pointer.x - slot.x;
    const ry = pointer.y - slot.y;
    grab = { u: rx * d.x + ry * d.y, v: -rx * d.y + ry * d.x };
    setCursor("grabbing");
  };
  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (grab || !shown) return;
    const over = hit(pointer.x, pointer.y);
    if (over !== hovering) {
      hovering = over;
      setCursor(over ? "grab" : "");
    }
  };
  const onUp = () => {
    if (grab) setCursor("");
    grab = null;
    hovering = false;
  };
  // Stop a touch on the card from scrolling the page.
  const onTouch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (shown && t && hit(t.clientX, t.clientY)) e.preventDefault();
  };

  window.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("touchstart", onTouch, { passive: false });
  window.addEventListener("resize", resize);

  const step = (dt: number) => {
    // drop-in spring on the anchors
    if (drop !== 0 || dropV !== 0) {
      dropV += (-90 * drop - 12 * dropV) * dt;
      drop += dropV * dt;
      if (Math.abs(drop) < 0.5 && Math.abs(dropV) < 5) drop = dropV = 0;
    }
    ropes.forEach((rope, side) => {
      rope[0].x = pivotX + (side ? 1 : -1) * ANCHOR_X * s;
      rope[0].y = ANCHOR_Y * s + drop;
    });

    const damping = Math.exp(-1.1 * dt);
    for (const p of free) {
      const vx = (p.x - p.ox) * damping;
      const vy = (p.y - p.oy) * damping;
      p.ox = p.x;
      p.oy = p.y;
      p.x += vx;
      p.y += vy + G * dt * dt;
    }

    const segment = strapLength / SEGMENTS;
    for (let n = 0; n < ITERATIONS; n++) {
      if (grab) {
        const d = axis();
        const t = Math.max(0, Math.min(1, grab.u / (BOTTOM * s)));
        const ex = pointer.x - (slot.x + d.x * grab.u - d.y * grab.v);
        const ey = pointer.y - (slot.y + d.y * grab.u + d.x * grab.v);
        const k = 0.35 / ((1 - t) ** 2 + t ** 2);
        slot.x += ex * (1 - t) * k;
        slot.y += ey * (1 - t) * k;
        foot.x += ex * t * k;
        foot.y += ey * t * k;
      }
      link(slot, foot, BOTTOM * s);
      link(joint, slot, HOOK * s);
      // the straps are solved last so they never stretch, however hard the card is pulled
      for (const rope of ropes) {
        for (let i = 0; i < SEGMENTS; i++) link(rope[i], rope[i + 1], segment, true);
      }
    }

    // twist around the vertical axis, excited by sideways motion
    const vx = (foot.x - foot.ox) / dt;
    yawV += (-22 * yaw - 2.4 * yawV + vx * 0.012) * dt;
    yaw += yawV * dt;
  };

  const curve = new THREE.CatmullRomCurve3(
    Array.from({ length: SEGMENTS + 1 }, () => new THREE.Vector3()),
    false,
    "centripetal"
  );
  const sample = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const tile = () => (1024 / 96) * STRAP_W * s;

  const drawRope = (mesh: THREE.Mesh, rope: Point[], side: number) => {
    rope.forEach((p, i) => curve.points[i].set(p.x - vw / 2, vh / 2 - p.y, (side ? 2 : -2) * (1 - i / SEGMENTS)));
    curve.updateArcLengths();
    const position = mesh.geometry.attributes.position as THREE.BufferAttribute;
    const uv = mesh.geometry.attributes.uv as THREE.BufferAttribute;
    const half = (STRAP_W * s) / 2;
    let along = 0;
    let px = 0;
    let py = 0;
    for (let i = 0; i < SAMPLES; i++) {
      const t = i / (SAMPLES - 1);
      curve.getPoint(t, sample);
      curve.getTangent(t, tangent);
      if (i) along += Math.hypot(sample.x - px, sample.y - py);
      px = sample.x;
      py = sample.y;
      const l = Math.hypot(tangent.x, tangent.y) || 1;
      const nx = (-tangent.y / l) * half;
      const ny = (tangent.x / l) * half;
      position.setXYZ(i * 3, sample.x - nx, sample.y - ny, sample.z);
      position.setXYZ(i * 3 + 1, sample.x, sample.y, sample.z + 2.5);
      position.setXYZ(i * 3 + 2, sample.x + nx, sample.y + ny, sample.z);
      for (let j = 0; j < 3; j++) uv.setXY(i * 3 + j, along / tile() + side * 0.5, j / 2);
    }
    position.needsUpdate = true;
    uv.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  };

  // ---- loop
  const about = document.getElementById("about");
  let last = performance.now();
  let pending = 0;
  let raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
    last = now;

    const r = about?.getBoundingClientRect();
    const visible = !!r && r.top < vh * 0.5 && r.bottom > 0;
    if (visible && !shown) {
      // entering About: drop in on the lanyard
      reset(reduced ? 0 : -vh - 200, reduced ? 0 : 0.6);
      canvas.style.visibility = "visible";
    } else if (!visible && shown) {
      canvas.style.visibility = "hidden";
      onUp();
    }
    shown = visible;
    if (!visible) return;

    pending += dt;
    while (pending >= STEP) {
      step(STEP);
      pending -= STEP;
    }

    const hang = Math.atan2(joint.x - slot.x, slot.y - joint.y);
    hardware.position.set(joint.x - vw / 2, vh / 2 - joint.y, 0);
    hardware.rotation.z = -hang;

    const d = axis();
    card.position.set(slot.x - vw / 2, vh / 2 - slot.y, 0);
    const idle = reduced ? -0.12 : -0.12 + Math.sin(now / 1700) * 0.09;
    card.rotation.set(0.03, Math.max(-1.2, Math.min(1.2, yaw)) + idle, Math.atan2(d.x, d.y), "ZYX");

    ropes.forEach((rope, side) => drawRope(straps[side], rope, side));
    renderer.render(scene, camera);
  };

  canvas.style.visibility = "hidden";
  resize();
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    onUp();
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.removeEventListener("touchstart", onTouch);
    window.removeEventListener("resize", resize);
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      (object.material as THREE.Material).dispose();
    });
    frontMap.dispose();
    backMap.dispose();
    strapMap.dispose();
    environment.dispose();
    renderer.dispose();
  };
}
