import { useMemo } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { P, Ribbon } from "../Ribbon";
import { at, C, IO, OUT, useFrameBox } from "../theme";

/** Zigzag of one broad brush that ends up covering the whole frame */
export const useScrub = (rows: number): { points: P[]; width: number } => {
  const { w, h } = useFrameBox();
  return useMemo(() => {
    const step = h / rows, points: P[] = [];
    for (let i = 0; i <= rows; i++) points.push(i % 2 ? [w * 1.12, (i - 0.15) * step] : [-w * 0.12, (i + 0.15) * step]);
    return { points, width: step * 2.5 };
  }, [w, h, rows]);
};

/** Frames 90 to 105: the official logo, on its own red, uncovered by the same brush */
export const LogoReveal = () => {
  const f = useCurrentFrame();
  const { w, h, u, wide, tall } = useFrameBox();
  const scrub = useScrub(tall ? 5 : 3);
  const lw = u * (wide ? 860 : tall ? 740 : 800), lh = (lw * 826) / 1313, head = at(f, 87, 97, 0, 1, IO), show = at(f, 90.5, 99.5, 0, 1, IO);
  const x = (w - lw) / 2, y = (h - lh) / 2;
  const pull: P[] = useMemo(() => [[x - 90 * u, y + lh * 0.12], [x + lw * 0.5, y + lh * 0.3], [x + lw + 90 * u, y + lh * 0.2], [x + lw * 0.5, y + lh * 0.75], [x - 60 * u, y + lh * 0.85], [x + lw * 0.6, y + lh * 1.05]], [x, y, lw, lh, u]);
  const shine = at(f, 95, 103, -0.6, 1.6, (n) => n);
  return (
    <AbsoluteFill>
      <svg width={w} height={h} style={{ position: "absolute" }}>
        <Ribbon {...scrub} color={C.logo} bristles={24} seed={9} shade={0.1 * (1 - at(f, 94, 99))} head={head} />
        <rect width={w} height={h} fill={C.logo} opacity={at(f, 95, 98.5, 0, 1, (n) => n)} />
      </svg>
      {shine > -0.6 && shine < 1.6 && <AbsoluteFill style={{ background: `linear-gradient(112deg, transparent ${shine * 100 - 26}%, rgba(255,214,150,.3) ${shine * 100}%, transparent ${shine * 100 + 26}%)` }} />}
      <svg width={w} height={h} style={{ position: "absolute", scale: String(0.9 + at(f, 90, 102, 0, 0.1, OUT)) }}>
        <defs><mask id="logo-wipe" maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}><Ribbon points={pull} width={lh * 0.95} bristles={16} seed={4} color="#ffffff" flat head={show} />{f >= 100 && <rect width={w} height={h} fill="#fff" />}</mask></defs>
        <image href={staticFile("logo-white.png")} x={x} y={y} width={lw} height={lh} mask="url(#logo-wipe)" />
      </svg>
      {/* keeps the PNG decoded before its first frame */}
      <Img src={staticFile("logo-white.png")} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
    </AbsoluteFill>
  );
};
