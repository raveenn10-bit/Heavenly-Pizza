import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { at, IO, OUT, rnd, useFrameBox } from "../theme";

// angle around the centre, distance, size, resting tilt, frame it arrives
const MAIN: [string, number, number, number, number, number][] = [
  ["red-bell-pepper", 236, 0.5, 170, -30, 20], ["green-bell-pepper", 338, 0.46, 165, 24, 20], ["black-olive", 74, 0.62, 190, 12, 19], ["mushroom", 128, 0.74, 230, -14, 18],
  ["mozzarella-cheese", 186, 1.02, 430, -8, 13], ["red-onion", 286, 0.92, 300, 18, 18], ["tomato-slice", -36, 1.06, 440, 14, 14],
  ["basil-leaf", 232, 1.08, 340, -20, 15], ["chicken-sausage", 108, 1.0, 340, 6, 19], ["grilled-chicken", 28, 1.05, 480, 10, 16],
];

/** Frames 18 to 39: real ingredients ride in on the paint, hang for a moment, then fold into the slice */
export const IngredientMotion = () => {
  const f = useCurrentFrame();
  const { w, h, u, tall, wide } = useFrameBox();
  const rx = w * (wide ? 0.34 : 0.31), ry = h * (tall ? 0.33 : 0.32), s = u * (tall ? 1.08 : wide ? 1 : 0.86);
  const fold = at(f, 35, 46, 0, 1, IO);
  const place = (deg: number, far: number, t: number, spin: number) => {
    const a = ((deg - (1 - t) * spin + (f - 18) * 0.9) * Math.PI) / 180, r = (far + (1 - t) * 1.5) * (1 - fold * 0.86);
    return { x: w / 2 + Math.cos(a) * rx * r, y: h / 2 + Math.sin(a) * ry * r };
  };
  return (
    <AbsoluteFill>
      {Array.from({ length: 14 }, (_, i) => {
        const t = at(f, 14 + (i % 6), 30 + (i % 6)), { x, y } = place(i * 77, 0.55 + rnd(i) * 0.95, t, 70), z = (64 + rnd(i + 9) * 60) * s;
        return <Img key={i} src={staticFile(`bit-${i % 10}.webp`)} style={{ position: "absolute", left: x - z / 2, top: y - z / 2, width: z, rotate: `${i * 50 + f * (i % 2 ? 2.4 : -2)}deg`, scale: String(1 - fold * 0.7), opacity: Math.min(1, t * 3) * (1 - at(f, 41, 46)), filter: `blur(${(1.5 + rnd(i + 4) * 2.5) * u}px) brightness(.8)` }} />;
      })}
      {MAIN.map(([n, deg, far, size, tilt, start], i) => {
        const t = at(f, start, start + 15, 0, 1, OUT), { x, y } = place(deg, far, t, 62), z = size * s;
        return <Img key={n} src={staticFile(`${n}.webp`)} style={{ position: "absolute", left: x - z / 2, top: y - z * 0.36, width: z, rotate: `${tilt + (1 - t) * (i % 2 ? 110 : -110) + (f - 18) * (i % 2 ? 1.1 : -1.1) + fold * (i % 2 ? 60 : -60)}deg`, scale: String((0.55 + t * 0.45) * (1 - fold * 0.72)), opacity: 1 - at(f, 42, 46), filter: `drop-shadow(0 ${26 * u}px ${22 * u}px rgba(15,6,3,.5))` }} />;
      })}
      {/* two close to the lens, out of focus */}
      {[["basil-leaf", -0.04, tall ? 0.9 : 0.92, 620, -30], ["tomato-slice", 1.02, tall ? 0.08 : 0.04, 560, 40]].map(([n, px, py, size, r], i) => {
        const t = at(f, 16 + i * 2, 34), z = (size as number) * s, out = at(f, 35, 46, 0, 1, IO), dir = i ? 1 : -1;
        return <Img key={n} src={staticFile(`${n}.webp`)} style={{ position: "absolute", left: (px as number) * w - z / 2 + dir * ((1 - t) * 600 + out * 700) * u, top: (py as number) * h - z * 0.36, width: z, rotate: `${(r as number) + f * 0.8 * dir}deg`, filter: `blur(${15 * u}px)`, opacity: 0.9 }} />;
      })}
    </AbsoluteFill>
  );
};
