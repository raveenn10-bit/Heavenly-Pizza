import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { P, Ribbon } from "../Ribbon";
import { at, C, IO, SWEEP, useFrameBox } from "../theme";

/** Frames 0 to 18, letting go by 30: paint sweeps in from every side, crosses, and runs off again */
export const ColorBurst = () => {
  const f = useCurrentFrame();
  const { w, h, u, tall } = useFrameBox();
  const S = useMemo(() => {
    const p = (...a: number[][]) => a.map(([x, y]) => [x * w, y * h] as P);
    const k = (tall ? 1.05 : 1) * u;
    return [
      { points: p([-0.15, 0.95], [0.2, 0.55], [0.55, 0.72], [0.8, 0.3], [1.15, 0.12]), width: 330 * k, color: C.burgundy, at: 0, bristles: 22 },
      { points: p([1.15, 0.9], [0.78, 0.82], [0.6, 0.4], [0.3, 0.42], [-0.15, 0.1]), width: 250 * k, color: C.orange, at: 2, bristles: 18 },
      { points: p([0.3, -0.18], [0.42, 0.25], [0.2, 0.55], [0.5, 0.8], [0.62, 1.2]), width: 120 * k, color: C.gold, at: 4, bristles: 11 },
      { points: p([-0.12, 0.3], [0.25, 0.14], [0.55, 0.36], [0.85, 0.62], [1.15, 0.6]), width: 200 * k, color: C.tomato, at: 5, bristles: 16 },
      { points: p([1.12, 0.2], [0.8, 0.12], [0.62, 0.52], [0.36, 0.7], [-0.12, 0.72]), width: 54 * k, color: C.ivory, at: 7, bristles: 7 },
    ];
  }, [w, h, u, tall]);
  return (
    <AbsoluteFill>
      <svg width={w} height={h}>
        {S.map((s, i) => <Ribbon key={i} seed={i + 2} {...s} head={at(f, s.at - 1, s.at + 14, 0, 1, SWEEP)} tail={at(f, 13 + i * 1.3, 25 + i * 1.3, 0, 1, IO)} />)}
        {/* flecks thrown off the brush */}
        {Array.from({ length: 16 }, (_, i) => {
          const a = i * 2.4, t = at(f, 5 + (i % 5), 24 + (i % 5)), d = (0.12 + (i % 7) * 0.075) * t;
          return <circle key={i} cx={w / 2 + Math.cos(a) * d * w * 1.1} cy={h / 2 + Math.sin(a) * d * h * 1.1} r={(3 + (i % 4) * 4) * u * (1 - at(f, 18, 28))} fill={[C.gold, C.orange, C.ivory][i % 3]} opacity={t > 0 ? 0.9 : 0} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
