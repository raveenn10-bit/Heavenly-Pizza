import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame } from "remotion";
import { at, OUT, rnd, useFrameBox } from "../theme";

/** Frames 39 to 60: the slice lands in a puff of flour and settles */
export const PizzaSliceReveal = () => {
  const f = useCurrentFrame();
  const { w, h, u, tall, wide } = useFrameBox();
  const land = spring({ frame: f - 38, fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 } }), t = at(f, 38, 43);
  const z = u * (tall ? 900 : wide ? 1060 : 900), cy = h * 0.49, drift = (f - 45) * 0.6 * u;
  const burst = at(f, 40, 56, 0, 1, OUT);
  return (
    <AbsoluteFill style={{ opacity: f < 38 ? 0 : 1 }}>
      <div style={{ position: "absolute", left: w / 2 - z * 0.75, top: cy - z * 0.75, width: z * 1.5, height: z * 1.5, opacity: t * 0.95, background: "radial-gradient(closest-side, rgba(233,130,37,.62), rgba(233,130,37,.2) 52%, transparent)" }} />
      <Img src={staticFile("flour-particles.webp")} style={{ position: "absolute", left: w / 2 - z * 0.8, top: cy - z * 0.4, width: z * 1.6, scale: String(0.35 + burst * 0.85), rotate: "-6deg", opacity: at(f, 40, 42) * (1 - at(f, 45, 60)) * 0.8 }} />
      {Array.from({ length: 20 }, (_, i) => {
        const a = i * 2.4 + 0.4, d = (0.42 + rnd(i) * 0.42) * z * (burst + (f - 45) * 0.003), s = (44 + rnd(i + 5) * 70) * u, near = i % 5 === 0;
        return <Img key={i} src={staticFile(near ? "basil-leaf.webp" : `bit-${i % 10}.webp`)} style={{ position: "absolute", left: w / 2 + Math.cos(a) * d * (wide ? 1.25 : 0.8) - s, top: cy + Math.sin(a) * d * (tall ? 1.25 : 0.72) - s * 0.7, width: s * (near ? 2.2 : 1.5), rotate: `${i * 47 + f * (i % 2 ? 2 : -2)}deg`, opacity: at(f, 39, 42), filter: `blur(${(near ? 5 : 1.5 + rnd(i + 2) * 2) * u}px) brightness(.85)` }} />;
      })}
      <div style={{ position: "absolute", left: w / 2 - z * 0.36, top: cy + z * 0.35, width: z * 0.72, height: z * 0.1, borderRadius: "50%", background: "rgba(14,5,2,.75)", filter: `blur(${26 * u}px)`, opacity: Math.min(1, land), scale: `${0.6 + land * 0.4} 1` }} />
      <Img src={staticFile("pizza-slice.webp")} style={{ position: "absolute", left: w / 2 - z / 2, top: cy - z * 0.34 - drift + (1 - land) * 330 * u, width: z, opacity: t, transformOrigin: "50% 20%", rotate: `${-26 + land * 24}deg`, scale: `${0.42 + land * 0.58} ${(0.42 + land * 0.58) * (1 + Math.max(0, land - 1) * 0.6 + (1 - Math.min(1, land)) * 0.12)}`, filter: `drop-shadow(0 ${34 * u}px ${30 * u}px rgba(14,5,2,.55)) contrast(1.05) saturate(1.08)` }} />
    </AbsoluteFill>
  );
};
