"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Seeded random, so the same pizza always looks the same */
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
const fbm = (x: number, y: number) => noise(x, y) * 0.5 + noise(x * 2.1, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3) * 0.15 + noise(x * 9, y * 9) * 0.08;
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));

function paint(size: number, fn: (x: number, y: number) => number[], colour = true) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const d = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const [r, gr, b] = fn(x / size, y / size);
    d.data.set([r, gr, b, 255], (y * size + x) * 4);
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const lump = (r: number, squash = 0.7, seed = 1, detail = 4) => {
  const ico = new THREE.IcosahedronGeometry(r, detail);
  ico.deleteAttribute("uv");
  ico.deleteAttribute("normal");
  const g = mergeVertices(ico); // shared corners give a smooth, moist surface
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 0.62 + 0.52 * noise(p.getX(i) / r * 1.5 + seed * 9, p.getZ(i) / r * 1.5 + p.getY(i) / r + seed) + 0.26 * noise(p.getX(i) / r * 4 + seed, p.getZ(i) / r * 4 + p.getY(i) / r * 3);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * squash, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
};
const strip = (r: number, arc: number, w: number) => { const g = new THREE.TorusGeometry(r, w, 7, 18, arc); g.rotateX(Math.PI / 2); g.scale(1, 0.75, 1); return g; };
const disc = (r: number, h: number) => { const g = new THREE.CylinderGeometry(r, r * 0.97, h, 28); return g; };

type Piece = { geo: () => THREE.BufferGeometry; colours: string[]; n: number; rough?: number; lift?: number; flat?: boolean };
const PIECES: Record<string, Piece[]> = {
  "devilled-chicken": [{ geo: () => lump(0.21, 0.62, 3), colours: ["#7A2E12", "#8A3B16", "#5F210D"], n: 15, rough: 0.32 }],
  "tandoori-chicken": [{ geo: () => lump(0.21, 0.62, 7), colours: ["#A9481C", "#94381A", "#B95F2A"], n: 15, rough: 0.55 }],
  "prawns-cuttlefish": [
    { geo: () => { const g = strip(0.15, 4.1, 0.066); return g; }, colours: ["#EE8C5E", "#F2A07A"], n: 9, rough: 0.35, lift: 0.03 },
    { geo: () => strip(0.15, Math.PI * 2, 0.045), colours: ["#F3E9D8"], n: 7, rough: 0.4 },
  ],
  "salami-sausage": [
    { geo: () => disc(0.27, 0.035), colours: ["#7E251F", "#8C2E24"], n: 8, rough: 0.4, flat: true },
    { geo: () => disc(0.16, 0.07), colours: ["#96502F", "#8A4527"], n: 9, rough: 0.45, flat: true },
  ],
  mozzarella: [{ geo: () => lump(0.27, 0.26, 5), colours: ["#FBF1DA", "#F8E8C4"], n: 13, rough: 0.25, flat: true }],
  "olives-mushroom": [
    { geo: () => strip(0.092, Math.PI * 2, 0.045), colours: ["#1C1719", "#2A2024"], n: 16, rough: 0.22 },
    { geo: () => { const s = new THREE.Shape(); s.moveTo(-0.055, -0.17); s.lineTo(0.055, -0.17); s.lineTo(0.05, 0); s.quadraticCurveTo(0.23, -0.03, 0.2, 0.08); s.quadraticCurveTo(0.1, 0.22, 0, 0.21); s.quadraticCurveTo(-0.1, 0.22, -0.2, 0.08); s.quadraticCurveTo(-0.23, -0.03, -0.05, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); return g; }, colours: ["#D9C3A0", "#CDB48D"], n: 10, rough: 0.6, flat: true },
  ],
  pineapple: [{ geo: () => { const g = new THREE.CylinderGeometry(0.24, 0.23, 0.085, 8, 1, false, 0, 1.0); g.translate(-0.06, 0, -0.12); return g; }, colours: ["#F3C33C", "#EDB52E", "#F7D25E"], n: 17, rough: 0.35, flat: true }],
  "nai-miris": [{ geo: () => strip(0.075, Math.PI * 1.7, 0.026), colours: ["#E2571E", "#D13A17", "#6C8B2A"], n: 24, rough: 0.28 }],
  "onion-pepper": [
    { geo: () => strip(0.3, 1.9, 0.03), colours: ["#4C8A32", "#C2301F", "#5B9A3B"], n: 15, rough: 0.28 },
    { geo: () => strip(0.24, 2.3, 0.017), colours: ["#D9B3CB", "#E9D6E2", "#A95C8C"], n: 15, rough: 0.3 },
  ],
};

export default function Pizza3D({ toppings, spice, size, crust }: { toppings: string[]; spice: string; size: string; crust: string }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ set: (t: string[], spice: string, size: string, crust: string) => void } | null>(null);
  const props = useRef({ toppings, spice, size, crust });
  props.current = { toppings, spice, size, crust };

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { el.dataset.failed = "true"; return; }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab";

    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.42;
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    const sun = new THREE.DirectionalLight("#FFE2BD", 3.1);
    sun.position.set(-3.4, 5.2, 2.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4 });
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.02;
    const rim = new THREE.DirectionalLight("#FF9A52", 1.1);
    rim.position.set(4, 1.6, -4);
    scene.add(sun, rim);

    const all = new THREE.Group(), pie = new THREE.Group();
    scene.add(all);
    all.add(pie);

    // board
    const wood = paint(512, (x, y) => { const g = fbm(x * 3, y * 34); const l = Math.abs(((x * 5) % 1) - 0.5) > 0.488 ? 0.55 : 1; return mix([64, 38, 22], [118, 75, 44], g * 1.25).map((v) => v * l); });
    const board = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.5, 0.14, 96), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.72 }));
    board.position.y = -0.11;
    board.receiveShadow = board.castShadow = true;
    all.add(board);

    // crust: a baked ring with uneven height and charred blisters
    const bake = paint(512, (x, y) => {
      const a = x * Math.PI * 2, b = y * Math.PI * 2, d = 5 + 0.7 * Math.cos(b), n = fbm(Math.cos(a) * d + 9, Math.sin(a) * d + 9 + 0.3 * Math.sin(b)), s = fbm(Math.cos(a) * d * 2.6 + 30, Math.sin(a) * d * 2.6 + 30 + Math.sin(b));
      const c = mix([222, 164, 92], [150, 80, 32], (n - 0.28) * 2.1);
      return mix(c, [58, 30, 16], (s - 0.66) * 7);
    });
    const ring = new THREE.TorusGeometry(2.0, 0.2, 28, 200);
    const rp = ring.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), a = Math.atan2(y, x), k = 0.8 + 0.42 * fbm(Math.cos(a) * 3.4 + 5, Math.sin(a) * 3.4 + 5) + 0.12 * noise(Math.cos(a) * 14, Math.sin(a) * 14 + z * 6);
      const cx = Math.cos(a) * 2.0, cy = Math.sin(a) * 2.0;
      rp.setXYZ(i, cx + (x - cx) * k, cy + (y - cy) * k, z * k * 0.86);
    }
    ring.rotateX(-Math.PI / 2);
    ring.computeVertexNormals();
    const crustMat = new THREE.MeshStandardMaterial({ map: bake, roughness: 0.82, bumpMap: bake, bumpScale: 0.6 });
    const crustMesh = new THREE.Mesh(ring, crustMat);
    crustMesh.position.y = 0.1;
    crustMesh.castShadow = crustMesh.receiveShadow = true;
    pie.add(crustMesh);

    // cheese over sauce
    const cheeseH = (x: number, z: number) => 0.06 * fbm(x * 2.6 + 7, z * 2.6 + 7) + 0.03 * noise(x * 8, z * 8);
    const cheese = paint(1024, (u, v) => {
      const x = (u - 0.5) * 3.9, y = (0.5 - v) * 3.9, r = Math.hypot(x, y);
      const n = fbm(x * 2.4 + 20, y * 2.4 + 20), b = fbm(x * 5 + 50, y * 5 + 50), h = noise(x * 34, y * 34);
      let c = mix([250, 222, 150], [232, 170, 78], n * 1.35);
      c = mix(c, [178, 92, 34], (b - 0.55) * 5);
      c = mix(c, [176, 44, 20], (0.36 - n) * 7 + Math.max(0, r - 1.62) * 3.6);
      return h > 0.93 ? mix(c, [70, 84, 34], 0.75) : c;
    });
    const plate = new THREE.RingGeometry(0.001, 1.9, 140, 44);
    const pp = plate.attributes.position, uv = plate.attributes.uv;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i);
      uv.setXY(i, x / 3.9 + 0.5, y / 3.9 + 0.5);
      pp.setZ(i, cheeseH(x, -y));
    }
    plate.rotateX(-Math.PI / 2);
    plate.computeVertexNormals();
    const cheeseMat = new THREE.MeshPhysicalMaterial({ map: cheese, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, side: THREE.DoubleSide });
    const cheeseMesh = new THREE.Mesh(plate, cheeseMat);
    cheeseMesh.position.y = 0.13;
    cheeseMesh.receiveShadow = true;
    pie.add(cheeseMesh);

    // toppings
    type Bit = { mesh: THREE.InstancedMesh; at: THREE.Matrix4[]; t: number; dir: 1 | -1; id: string };
    let bits: Bit[] = [];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
    const build = (id: string) => (PIECES[id] ?? []).forEach((p, k) => {
      const r = rng(id.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7 + k * 91) % 2147483646 + 1);
      const mesh = new THREE.InstancedMesh(p.geo(), new THREE.MeshPhysicalMaterial({ roughness: p.rough ?? 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }), p.n);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      const off = r() * 6.28, at: THREE.Matrix4[] = [];
      for (let i = 0; i < p.n; i++) {
        const a = off + i * 2.39996 + (r() - 0.5) * 0.35, d = 1.62 * Math.sqrt((i + 0.45) / p.n) + (r() - 0.5) * 0.12, x = Math.cos(a) * d, z = Math.sin(a) * d;
        const tilt = p.flat ? 0.12 : 0.3;
        e.set((r() - 0.5) * tilt, r() * 6.28, (r() - 0.5) * tilt);
        at.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.165 + cheeseH(x, z) + (p.lift ?? 0), z), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3().setScalar(0.85 + r() * 0.35)));
        mesh.setColorAt(i, new THREE.Color(p.colours[Math.floor(r() * p.colours.length)]).multiplyScalar(0.8 + r() * 0.16));
      }
      pie.add(mesh);
      bits.push({ mesh, at, t: still ? 1 : 0, dir: 1, id });
    });
    const pose = (b: Bit) => {
      b.at.forEach((to, i) => {
        const n = b.at.length, k = Math.min(1, Math.max(0, (b.t * 1.6 - (i / n) * 0.6))), ease = 1 - Math.pow(1 - k, 3);
        to.decompose(v, q, s);
        v.y += (1 - ease) * 1.5;
        s.multiplyScalar(Math.min(1, k * 3));
        b.mesh.setMatrixAt(i, m.compose(v, q, s));
      });
      b.mesh.instanceMatrix.needsUpdate = true;
    };
    const drop = (b: Bit) => { pie.remove(b.mesh); b.mesh.geometry.dispose(); (b.mesh.material as THREE.Material).dispose(); b.mesh.dispose(); };

    let scale = 1, wantScale = 1;
    const tint = new THREE.Color("#fff"), wantTint = new THREE.Color("#fff");
    let puff = 1, wantPuff = 1;
    const set = (ids: string[], sp: string, sz: string, cr: string) => {
      bits.forEach((b) => (b.dir = ids.includes(b.id) ? 1 : -1));
      ids.filter((id) => !bits.some((b) => b.id === id)).forEach(build);
      wantScale = sz === "regular" ? 0.78 : sz === "medium" ? 0.89 : 1;
      wantTint.set(sp === "nai-miris" ? "#FFB08C" : sp === "devilled" ? "#FFDDBB" : "#FFFFFF");
      wantPuff = cr === "garlic-herb" ? 0.72 : cr === "cheese-burst" ? 1.22 : 1;
      if (still) { scale = wantScale; tint.copy(wantTint); puff = wantPuff; }
      bits.forEach(pose);
      if (still) requestAnimationFrame(frame);
    };
    api.current = { set };

    let spin = 0.4, vel = 0, tilt = 0, raf = 0, prev = 0, dragging = false, lx = 0, ly = 0, seen = false;
    const place = () => { const a = el.clientWidth / el.clientHeight, d = a < 1.1 ? 10.6 / Math.max(a, 0.62) * 0.95 : 9.6; cam.position.set(0, d * 0.76, d * 0.65); cam.lookAt(0, 0, 0); };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000 || 0.016);
      prev = now;
      if (!still) {
        if (!dragging) { spin += dt * 0.14 + vel; vel *= 0.94; tilt *= 0.96; }
        const k = 1 - Math.exp(-dt * 7);
        scale += (wantScale - scale) * k; puff += (wantPuff - puff) * k; tint.lerp(wantTint, k);
        bits.forEach((b) => { if ((b.dir > 0 && b.t < 1) || b.dir < 0) { b.t += b.dir * dt * (b.dir > 0 ? 1.25 : 2.6); pose(b); } });
      }
      bits = bits.filter((b) => (b.dir < 0 && (b.t <= 0 || still) ? (drop(b), false) : true));
      all.rotation.set(tilt, spin, 0);
      pie.scale.set(scale, 1, scale);
      crustMesh.scale.set(1, puff, 1);
      cheeseMat.color.copy(tint);
      renderer.render(scene, cam);
      if (!still && seen) raf = requestAnimationFrame(frame);
    };
    const resize = () => { renderer.setSize(el.clientWidth, el.clientHeight, false); cam.aspect = el.clientWidth / el.clientHeight; place(); cam.updateProjectionMatrix(); if (still) frame(0); };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    const p = props.current;
    set(p.toppings, p.spice, p.size, p.crust);
    const io = new IntersectionObserver(([x]) => { cancelAnimationFrame(raf); seen = x.isIntersecting; if (seen) raf = requestAnimationFrame(frame); });
    io.observe(el);
    const down = (ev: PointerEvent) => { dragging = true; lx = ev.clientX; ly = ev.clientY; el.setPointerCapture(ev.pointerId); };
    const mv = (ev: PointerEvent) => { if (!dragging) return; vel = (ev.clientX - lx) * 0.0012; spin += (ev.clientX - lx) * 0.008; tilt = Math.max(-0.35, Math.min(0.3, tilt + (ev.clientY - ly) * 0.004)); lx = ev.clientX; ly = ev.clientY; if (still) frame(0); };
    const up = () => { dragging = false; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); api.current = null;
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      bits.forEach(drop);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const mt = o.material as THREE.MeshStandardMaterial; mt.map?.dispose(); mt.dispose(); } });
      scene.environment?.dispose(); pm.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, []);

  const key = toppings.join();
  useEffect(() => { api.current?.set(key ? key.split(",") : [], spice, size, crust); }, [key, spice, size, crust]);
  return <div ref={host} className="h-full w-full" />;
}
