import { Easing, interpolate, useVideoConfig } from "remotion";

export const C = { burgundy: "#842B20", orange: "#E98225", gold: "#D6BA8C", ivory: "#FAF7F0", charcoal: "#211C18", tomato: "#C8391F", logo: "#FF3006" };

export const OUT = Easing.bezier(0.25, 0.75, 0.25, 1);
export const IO = Easing.bezier(0.65, 0, 0.35, 1);
export const SWEEP = Easing.bezier(0.33, 0.02, 0.2, 1);
export const LINEAR = Easing.linear;

/** Clamped interpolate, the shape used all through the film */
export const at = (f: number, a: number, b: number, from = 0, to = 1, easing: (n: number) => number = OUT) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** u is one design pixel on a 1080 short side */
export const useFrameBox = () => {
  const { width: w, height: h } = useVideoConfig();
  return { w, h, u: Math.min(w, h) / 1080, tall: h > w * 1.2, wide: w > h * 1.2 };
};

/** Same number for the same seed, every render */
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
