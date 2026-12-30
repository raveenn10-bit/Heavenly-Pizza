import { ReactNode } from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { Ribbon } from "./Ribbon";
import { ColorBurst } from "./scenes/ColorBurst";
import { HandwrittenReveal } from "./scenes/HandwrittenReveal";
import { IngredientMotion } from "./scenes/IngredientMotion";
import { LogoReveal, useScrub } from "./scenes/LogoReveal";
import { PizzaSliceReveal } from "./scenes/PizzaSliceReveal";
import { at, C, IO, useFrameBox } from "./theme";

const Stage = () => {
  const f = useCurrentFrame(), t = at(f, 9, 24);
  return (
    <AbsoluteFill style={{ background: C.charcoal }}>
      <AbsoluteFill style={{ opacity: t, background: "radial-gradient(ellipse at 50% 46%, #8A2F20 0%, #5C1D14 40%, #2A1410 78%, #1B1512 100%)" }} />
    </AbsoluteFill>
  );
};

/** Frames 52 to 62: burgundy paint scrubbed over the slice, and the page the name is written on */
const BurgundyWipe = () => {
  const f = useCurrentFrame(), { w, h, tall } = useFrameBox();
  const scrub = useScrub(tall ? 5 : 3);
  return (
    <svg width={w} height={h} style={{ position: "absolute" }}>
      <Ribbon {...scrub} color={C.burgundy} bristles={34} seed={3} shade={0.13} head={at(f, 51.5, 62, 0, 1, IO)} />
      <rect width={w} height={h} fill={C.burgundy} opacity={at(f, 59, 64, 0, 0.62)} />
    </svg>
  );
};

const Film = () => {
  const f = useCurrentFrame();
  const show = (a: number, b: number, n: ReactNode) => (f >= a && f < b ? n : null);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.charcoal }}>
      {show(-1, 64, <Stage />)}
      {show(12, 47, <IngredientMotion />)}
      {show(-1, 32, <ColorBurst />)}
      {show(36, 63, <PizzaSliceReveal />)}
      {show(51, 99, <BurgundyWipe />)}
      {show(58, 99, <HandwrittenReveal />)}
      {show(86, 200, <LogoReveal />)}
    </AbsoluteFill>
  );
};

/** 105 frames at 30 fps, clean */
export const HeavenlyPizzaBrandReveal = () => <Film />;

/**
 * Moments inside each frame's open shutter: ten while things move fast, one while the name is written and the logo rests.
 * tools/encode.py averages them into true motion blur and must use the same rule.
 */
const samples = (f: number) => (f < 64 || (f >= 87 && f < 97) ? 10 : 1);
export const MOMENTS = Array.from({ length: 105 }, (_, f) => Array.from({ length: samples(f) }, (_, k) => f + (k / samples(f)) * 0.5)).flat();
export const Shutter = () => <Freeze frame={MOMENTS[useCurrentFrame()]}><Film /></Freeze>;
