"use client";

import { MutableRefObject, useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ATLAS_GRID, BASE_MARGIN, LAYOUT, PIECES, SIZE_SCALE, isShown } from "@/lib/studioLayout";

export interface PizzaControls {
  view: (v: "top" | "side") => void;
  zoom: (step: number) => void;
  reset: () => void;
  spin: (on: boolean) => void;
}
interface Props {
  toppings: string[];
  size: string;
  crust: string;
  spice: string;
  controls: MutableRefObject<PizzaControls | null>;
  onReady: () => void;
  onFail: () => void;
  onTouch: () => void;
}

const GRID = 24;
const SURFACE = 0.105;
const SIDE = 0.86; // resting camera height, radians above the table
const TOP = 1.5;

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};

/** Brightness of the pizza photo on a small grid. Pale cheese and dough sit higher than sauce and char. */
function relief(img: CanvasImageSource) {
  const n = 160, c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.filter = "blur(1px)";
  g.drawImage(img, 0, 0, n, n);
  const d = g.getImageData(0, 0, n, n).data;
  return (x: number, z: number) => {
    const px = Math.min(n - 1, Math.max(0, Math.round((x / BASE_MARGIN / 2 + 0.5) * (n - 1))));
    const py = Math.min(n - 1, Math.max(0, Math.round((z / BASE_MARGIN / 2 + 0.5) * (n - 1))));
    const i = (py * n + px) * 4;
    return (d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1) / 255;
  };
}

/** One surface from the middle of the pizza, over the crust and down to the board, wearing the photo */
function pizzaGeometry(h: (x: number, z: number) => number) {
  const ANG = 240, IN = 46, RIM = 26, SIDE_ROWS = 10, rows = IN + RIM + SIDE_ROWS;
  const pos: number[] = [], uv: number[] = [], rise: number[] = [], idx: number[] = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= ANG; i++) {
    const a = (i / ANG) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const wob = noise(ca * 3 + 7, sa * 3 + 7) - 0.5, inner = 0.81 + wob * 0.05;
    let r: number, y: number, tr: number, up = 0;
    if (j <= IN) { r = (j / IN) * inner; tr = r; y = SURFACE + (h(ca * r, sa * r) - 0.45) * 0.05; }
    else if (j <= IN + RIM) {
      const t = (j - IN) / RIM;
      r = inner + (0.985 - inner) * t; tr = r;
      const hump = Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.02)) ** 0.75;
      up = hump * (0.105 + wob * 0.04 + (noise(ca * 9, sa * 9) - 0.5) * 0.035);
      y = SURFACE + (h(ca * r, sa * r) - 0.45) * 0.045 - t * 0.012;
    } else {
      const t = (j - IN - RIM) / SIDE_ROWS, b = t * Math.PI * 0.5;
      r = 0.985 + Math.sin(Math.min(1, t * 2) * Math.PI) * 0.014 - t * t * 0.05; tr = 0.985 - t * 0.075; // the photo folds back down the side
      const topY = SURFACE - 0.012 + 0.105 * Math.sin(Math.PI * 0.92) ** 0.75;
      y = topY * (1 - Math.sin(b)); up = 0;
    }
    pos.push(ca * r, y, sa * r);
    rise.push(up);
    uv.push(0.5 + (ca * tr) / BASE_MARGIN / 2, 0.5 - (sa * tr) / BASE_MARGIN / 2);
    if (j < rows && i < ANG) { const p = j * (ANG + 1) + i, q = p + ANG + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const flat = Float32Array.from(pos);
  /** puff 1 is hand-tossed, lower is thinner, higher is stuffed */
  const setPuff = (puff: number) => {
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < rise.length; i++) p.setY(i, flat[i * 3 + 1] + rise[i] * puff);
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  setPuff(1);
  return { g, setPuff };
}

/** Turns one photo cutout into a solid piece with the right thickness */
function pieceGeometry(cell: number, code: string, th: number) {
  const raw = atob(code), N = GRID + 1, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const H = (x: number, y: number) => Math.max(0, raw.charCodeAt(y * N + x));
  const cx = cell % ATLAS_GRID, cy = Math.floor(cell / ATLAS_GRID);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    pos.push(x / GRID - 0.5, (Math.max(0, H(x, y) - 1) / 254) * th, y / GRID - 0.5);
    uv.push((cx + 0.004 + (x / GRID) * 0.992) / ATLAS_GRID, 1 - (cy + 0.004 + (y / GRID) * 0.992) / ATLAS_GRID);
  }
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    if (!(H(x, y) || H(x + 1, y) || H(x, y + 1) || H(x + 1, y + 1))) continue;
    const p = y * N + x;
    idx.push(p, p + N, p + 1, p + 1, p + N, p + N + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function walnut() {
  const w = 512, c = document.createElement("canvas");
  c.width = c.height = w;
  const g = c.getContext("2d")!, d = g.createImageData(w, w);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / w, bend = noise(u * 2.2, v * 1.4) * 0.5 + noise(u * 5, v * 3) * 0.12;
    const ring = 0.5 + 0.5 * Math.sin((v * 5 + bend * 1.5) * 6.28), pore = noise(u * 9, v * 150), fine = noise(u * 26, v * 256);
    const t = 0.34 + ring * 0.2 + (pore - 0.5) * 0.34 + (fine - 0.5) * 0.16, i = (y * w + x) * 4;
    d.data[i] = 44 + t * 74; d.data[i + 1] = 25 + t * 45; d.data[i + 2] = 15 + t * 27; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export default function Pizza3D(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef(props);
  live.current = props;
  const sync = useRef<((first?: boolean) => void) | null>(null);

  useEffect(() => {
    const el = host.current!;
    const forced = new URLSearchParams(location.search).get("render") === "3d"; // for testing on machines without a GPU
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      live.current.onFail();
      return;
    }
    const gl = renderer.getContext(), info = gl.getExtension("WEBGL_debug_renderer_info");
    const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    if (!forced && /swiftshader|llvmpipe|software|basic render/i.test(gpu)) {
      renderer.dispose();
      live.current.onFail();
      return;
    }

    let gone = false, raf = 0;
    const trash: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(x: T) => { trash.push(x); return x; };
    const small = innerWidth < 768;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
    const pm = keep(new THREE.PMREMGenerator(renderer)), room = new RoomEnvironment();
    const env = keep(pm.fromScene(room, 0.05));
    room.dispose();
    scene.environment = env.texture;
    scene.environmentIntensity = 0.46;
    const key = new THREE.DirectionalLight("#FFF7EC", 3.0);
    key.position.set(-2.3, 2.9, -1.5);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(key.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 1, far: 7 });
    key.shadow.radius = 3.5;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.006;
    const back = new THREE.DirectionalLight("#FFD0A0", 0.5);
    back.position.set(2.5, 1.1, -2.6);
    scene.add(key, back);

    const table = new THREE.Group(), pie = new THREE.Group();
    scene.add(table);
    table.add(pie);

    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const cg = c.getContext("2d")!, fade = cg.createRadialGradient(128, 128, 62, 128, 128, 128);
    fade.addColorStop(0, "rgba(0,0,0,.62)"); fade.addColorStop(0.45, "rgba(0,0,0,.26)"); fade.addColorStop(1, "rgba(0,0,0,0)");
    cg.fillStyle = fade; cg.fillRect(0, 0, 256, 256);
    const ground = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.7, 3.7)), keep(new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false })));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.135;
    table.add(ground);

    const wood = keep(walnut());
    const boardGeo = keep(new THREE.LatheGeometry([[0, 0], [1.1, 0], [1.128, -0.006], [1.142, -0.022], [1.146, -0.06], [1.138, -0.1], [1.115, -0.125], [0, -0.13]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 128));
    const bp = boardGeo.attributes.position, bu = boardGeo.attributes.uv;
    for (let i = 0; i < bp.count; i++) bu.setXY(i, bp.getX(i) * 0.42 + 0.5, bp.getZ(i) * 0.42 + 0.5 + bp.getY(i) * 0.9);
    const board = new THREE.Mesh(boardGeo, keep(new THREE.MeshStandardMaterial({ map: wood, bumpMap: wood, bumpScale: 0.6, roughness: 0.62, side: THREE.DoubleSide })));
    board.receiveShadow = true;
    table.add(board);

    const load = (url: string) => new THREE.TextureLoader().loadAsync(url);
    Promise.all([load("/images/studio/base.webp"), load("/images/studio/toppings.webp")]).then(([base, atlas]) => {
      if (gone) { base.dispose(); atlas.dispose(); return; }
      [base, atlas].forEach((t) => { keep(t); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); });
      const h = relief(base.image as CanvasImageSource), { g, setPuff } = pizzaGeometry(h);
      keep(g);
      const skin = keep(new THREE.MeshStandardMaterial({ map: base, bumpMap: base, bumpScale: 1.6, roughness: 0.68 }));
      const dough = new THREE.Mesh(g, skin);
      dough.castShadow = dough.receiveShadow = true;
      pie.add(dough);

      // toppings: one instanced mesh for each cutout
      const food = keep(new THREE.MeshStandardMaterial({ map: atlas, bumpMap: atlas, bumpScale: 0.8, alphaTest: 0.5, alphaToCoverage: true, roughness: 0.56, side: THREE.DoubleSide }));
      const soft = keep(new THREE.MeshStandardMaterial({ map: atlas, transparent: true, depthWrite: false, roughness: 0.42 }));
      const depth = keep(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlas, alphaTest: 0.5 }));
      const byCell = new Map<number, number[]>();
      LAYOUT.forEach((p, i) => { const k = PIECES[p.kind].v[p.variant].c; byCell.set(k, [...(byCell.get(k) ?? []), i]); });
      const bits = LAYOUT.map((p) => ({ p, t: 0, want: 0, wait: 0, mesh: null as unknown as THREE.InstancedMesh, at: 0 }));
      byCell.forEach((list) => {
        const p = LAYOUT[list[0]], spec = PIECES[p.kind], v = spec.v[p.variant], melt = p.kind === "melt";
        const mesh = new THREE.InstancedMesh(keep(pieceGeometry(v.c, v.h, spec.th / spec.size)), melt ? soft : food, list.length);
        mesh.castShadow = !melt; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.customDepthMaterial = depth; mesh.renderOrder = melt ? 1 : 2;
        list.forEach((i, at) => { bits[i].mesh = mesh; bits[i].at = at; });
        pie.add(mesh); trash.push(mesh);
      });

      // herbs and chilli flakes
      const flakeGeo = keep(new THREE.PlaneGeometry(1, 0.42, 3, 1)), fp = flakeGeo.attributes.position;
      for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.cos(fp.getX(i) * 3) * 0.16);
      flakeGeo.rotateX(-Math.PI / 2); flakeGeo.computeVertexNormals();
      const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
      const flakes = (n: number, seed: number, colours: string[], from: number, to: number, rim: boolean) => {
        const r = rng(seed), mesh = new THREE.InstancedMesh(flakeGeo, keep(new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide })), n);
        for (let i = 0; i < n; i++) {
          const a = r() * 6.283, d = Math.sqrt(from * from + r() * (to * to - from * from)), t = rim ? (d - 0.81) / 0.175 : 0;
          v3.set(Math.cos(a) * d, SURFACE + 0.016 + (rim ? 0.074 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.02)) ** 0.75 : 0), Math.sin(a) * d);
          q4.setFromEuler(e3.set((r() - 0.5) * 0.7, r() * 6.283, (r() - 0.5) * 0.7));
          mesh.setMatrixAt(i, m4.compose(v3, q4, s3.setScalar(0.012 + r() * 0.014)));
          mesh.setColorAt(i, new THREE.Color(colours[Math.floor(r() * colours.length)]));
        }
        mesh.castShadow = true; mesh.frustumCulled = false; mesh.count = 0; pie.add(mesh); trash.push(mesh);
        return { mesh, n, now: 0, want: 0 };
      };
      const herbs = flakes(260, 11, ["#3D5A22", "#54702E", "#2F4719", "#E8D3A2"], 0.83, 0.96, true);
      const heat = flakes(200, 29, ["#B5240F", "#8E1A0C", "#D2451C", "#E0A63A"], 0.03, 0.8, false);

      const tint = new THREE.Color("#fff"), wantTint = new THREE.Color("#fff");
      let scale = 1, wantScale = 1, puff = 1, wantPuff = 1;
      const START = { az: 0.35, el: still ? SIDE : TOP, zoom: 1 };
      const view = { ...START }, goal = { az: 0.35, el: SIDE, zoom: 1 };
      let auto = !still, busy = true, seen = false, prev = 0, frames = 0, slow = 0, pop = still ? 1 : 0;

      const wake = () => { busy = true; if (seen && !raf && !gone) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
      const apply = (first = false) => {
        const p = live.current;
        let k = 0;
        bits.forEach((b) => {
          const on = isShown(b.p, p.toppings, p.size, p.crust) ? 1 : 0;
          if (on && !b.want) b.wait = first ? 0 : (k++) * 0.028;
          b.want = on;
          if (first || still) b.t = on;
        });
        wantScale = SIZE_SCALE[p.size];
        wantPuff = p.crust === "garlic-herb" ? 0.55 : p.crust === "cheese-burst" ? 1.32 : 1;
        herbs.want = p.crust === "garlic-herb" ? 1 : 0;
        heat.want = p.spice === "nai-miris" ? 1 : p.spice === "devilled" ? 0.35 : 0;
        wantTint.set(p.spice === "nai-miris" ? "#FFD9C6" : p.spice === "devilled" ? "#FFF6EC" : "#FFFFFF");
        if (first || still) { scale = wantScale; puff = wantPuff; setPuff(puff); herbs.now = herbs.want; heat.now = heat.want; tint.copy(wantTint); }
        bits.forEach(pose);
        wake();
      };
      const pose = (b: (typeof bits)[number]) => {
        const p = b.p, spec = PIECES[p.kind], x = p.x * scale, z = p.z * scale, t = b.t;
        const fall = b.want ? (1 - t) ** 2 * 0.75 : (1 - t) * 0.22, size = spec.size * p.scale * (b.want ? Math.min(1, t * 2.4) : t);
        v3.set(x, SURFACE + (h(p.x, p.z) - 0.45) * 0.05 + (p.kind === "melt" ? 0.004 : 0.012) + p.layer * 0.004 + fall, z);
        q4.setFromEuler(e3.set((hash(p.x, p.z) - 0.5) * 0.12, p.turn + (b.want ? (1 - t) * 1.3 : 0), (hash(p.z, p.x) - 0.5) * 0.12));
        b.mesh.setMatrixAt(b.at, m4.compose(v3, q4, s3.setScalar(Math.max(0.0001, size))));
        b.mesh.instanceMatrix.needsUpdate = true;
      };

      const place = () => {
        const w = el.clientWidth, H = el.clientHeight, asp = w / H, half = Math.tan(THREE.MathUtils.degToRad(14));
        const tall = 1.2 * Math.sin(view.el) + 0.16, d = Math.max(tall / half, 1.24 / (half * asp)) * 1.04 / view.zoom + 0.16;
        cam.position.set(Math.sin(0) * d, Math.sin(view.el) * d, Math.cos(view.el) * d);
        cam.up.set(0, 1, 0);
        cam.lookAt(0, -0.045, 0);
        table.rotation.y = view.az;
      };
      const frame = (now: number) => {
        raf = 0;
        const gap = now - prev, dt = Math.min(0.05, gap / 1000 || 0.016);
        prev = now;
        // give up on 3D where it cannot keep a usable frame rate
        if (!forced && frames < 45) { frames++; if (frames > 8 && gap > 110) slow++; if (slow > 18) { live.current.onFail(); return; } }
        const ease = (r: number) => 1 - Math.exp(-dt * r);
        let moving = false;
        const go = (a: number, b: number, r: number, eps = 0.0006) => { if (Math.abs(b - a) < eps) return b; moving = true; return a + (b - a) * ease(r); };
        if (auto) { goal.az += dt * 0.16; moving = true; }
        view.az = go(view.az, goal.az, 9); view.el = go(view.el, goal.el, frames < 200 ? 3.2 : 5); view.zoom = go(view.zoom, goal.zoom, 7);
        pop = go(pop, 1, 4);
        const s0 = scale;
        scale = go(scale, wantScale, 6);
        const p0 = puff;
        puff = go(puff, wantPuff, 6, 0.004);
        if (p0 !== puff) setPuff(puff);
        for (const f of [herbs, heat]) { f.now = go(f.now, f.want, 5, 0.004); f.mesh.count = Math.round(f.now * f.n * scale * scale); }
        if (!tint.equals(wantTint)) { tint.lerp(wantTint, ease(5)); if (Math.abs(tint.g - wantTint.g) + Math.abs(tint.b - wantTint.b) < 0.004) tint.copy(wantTint); else moving = true; }
        skin.color.copy(tint);
        bits.forEach((b) => {
          if (b.t === b.want) { if (s0 !== scale && b.t) pose(b); return; }
          moving = true;
          if (b.wait > 0) { b.wait -= dt; return; }
          b.t = b.want ? Math.min(1, b.t + dt * 2.3) : Math.max(0, b.t - dt * 3.6);
          pose(b);
        });
        dough.scale.set(scale, 1, scale);
        board.scale.set(scale, 1, scale); ground.scale.setScalar(scale);
        herbs.mesh.scale.set(scale, 0.45 + puff * 0.55, scale); heat.mesh.scale.set(scale, 1, scale);
        herbs.mesh.visible = herbs.mesh.count > 0;
        table.scale.setScalar(0.9 + 0.1 * pop);
        place();
        renderer.render(scene, cam);
        busy = moving;
        if (busy && seen && !gone) raf = requestAnimationFrame(frame);
      };

      const resize = () => {
        const w = el.clientWidth, H = el.clientHeight;
        if (!w || !H) return;
        renderer.setSize(w, H, false);
        cam.aspect = w / H;
        cam.updateProjectionMatrix();
        wake();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      const io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) wake(); else { cancelAnimationFrame(raf); raf = 0; } });
      io.observe(el);

      // One finger sideways turns the pizza, up and down still scrolls the page, two fingers zoom
      const fingers = new Map<number, { x: number; y: number }>();
      let pinch = 0;
      const stop = () => { if (auto) { auto = false; live.current.onTouch(); } };
      const down = (ev: PointerEvent) => { stop(); fingers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); el.setPointerCapture(ev.pointerId); if (fingers.size === 2) { const [a, b] = [...fingers.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } };
      const move = (ev: PointerEvent) => {
        const f = fingers.get(ev.pointerId);
        if (!f) return;
        const dx = ev.clientX - f.x, dy = ev.clientY - f.y;
        f.x = ev.clientX; f.y = ev.clientY;
        if (fingers.size === 2) {
          const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinch) goal.zoom = THREE.MathUtils.clamp(goal.zoom * (d / pinch), 0.9, 2);
          pinch = d;
        } else {
          goal.az += dx * 0.0085;
          if (ev.pointerType === "mouse") goal.el = THREE.MathUtils.clamp(goal.el + dy * 0.005, 0.42, TOP);
        }
        wake();
      };
      const up = (ev: PointerEvent) => { fingers.delete(ev.pointerId); pinch = 0; };
      const wheel = (ev: WheelEvent) => { if (!ev.ctrlKey) return; ev.preventDefault(); stop(); goal.zoom = THREE.MathUtils.clamp(goal.zoom * Math.exp(-ev.deltaY * 0.006), 0.9, 2); wake(); };
      el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("wheel", wheel, { passive: false });

      live.current.controls.current = {
        view: (v) => { stop(); goal.el = v === "top" ? TOP : SIDE; wake(); },
        zoom: (n) => { stop(); goal.zoom = THREE.MathUtils.clamp(goal.zoom + n, 0.9, 2); wake(); },
        reset: () => { goal.el = SIDE; goal.zoom = 1; goal.az = 0.35 + Math.round((view.az - 0.35) / (Math.PI * 2)) * Math.PI * 2; wake(); },
        spin: (on) => { auto = on && !still; wake(); },
      };
      sync.current = apply;
      trash.push({ dispose: () => { ro.disconnect(); io.disconnect(); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("wheel", wheel); } });
      resize();
      apply(true);
      seen = true;
      frame(performance.now());
      live.current.onReady();
    }).catch(() => { if (!gone) live.current.onFail(); });

    const lost = (e: Event) => { e.preventDefault(); live.current.onFail(); };
    renderer.domElement.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      sync.current = null;
      live.current.controls.current = null;
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      trash.forEach((x) => x.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  const picks = props.toppings.join();
  useEffect(() => { sync.current?.(); }, [picks, props.size, props.crust, props.spice]);
  return <div ref={host} className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />;
}
