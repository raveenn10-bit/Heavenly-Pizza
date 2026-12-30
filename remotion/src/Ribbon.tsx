import { useMemo } from "react";
import { rnd } from "./theme";

export type P = [number, number];

/** Smooth curve through the given points */
const spline = (p: P[], n = 60): P[] => {
  const q = [p[0], ...p, p[p.length - 1]], out: P[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(t)), f = t - k;
    const [a, b, c, d] = [q[k], q[k + 1], q[k + 2], q[k + 3]];
    out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) as P);
  }
  return out;
};

const mix = (a: string, b: string, t: number) => {
  const v = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = v(a), B = v(b);
  return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * t)).join(",")})`;
};

/**
 * A loaded brush: many bristles following one curve, each a little ahead or behind.
 * head and tail run 0 to 1 along the curve; what lies between them is painted.
 */
export const Ribbon = ({ points, width, head, tail = 0, color, bristles = 16, seed = 1, dry = 0.5, shade = 0.22, flat }: {
  points: P[]; width: number; head: number; tail?: number; color: string; bristles?: number; seed?: number; dry?: number; shade?: number; flat?: boolean;
}) => {
  const lines = useMemo(() => {
    const c = spline(points);
    return Array.from({ length: bristles }, (_, j) => {
      const o = (j / (bristles - 1) - 0.5) * 2, r = rnd(seed * 31 + j), r2 = rnd(seed * 57 + j * 3);
      const d = c.map(([x, y], i) => {
        const [ax, ay] = c[Math.max(0, i - 1)], [bx, by] = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, t = i / (c.length - 1);
        const body = 0.72 + 0.28 * Math.sin(t * Math.PI) + 0.07 * Math.sin(t * 9 + seed), off = (o * width * body) / 2 + Math.sin(t * 5 + j) * width * 0.008;
        return `${(x - ((by - ay) / l) * off).toFixed(1)} ${(y + ((bx - ax) / l) * off).toFixed(1)}`;
      });
      const edge = Math.abs(o) ** 3;
      // light rolls across the paint: one side lit, the other in shade
      const lit = (r - 0.5) * 0.9 - o * 0.5;
      return { d: "M" + d.join("L"), lag: r2 * 0.07 + edge * 0.05 * dry, w: (width / bristles) * (2.3 - edge * dry * 1.5) * (0.8 + r * 0.4), c: flat ? color : lit > 0 ? mix(color, "#FFF3DC", lit * shade * 1.6) : mix(color, "#140A07", -lit * shade * 2) };
    });
  }, [points, width, color, bristles, seed, dry, shade, flat]);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {lines.map((l, i) => {
        const a = Math.max(0, tail * 1.12 - l.lag), b = Math.min(1, Math.max(0, head * 1.12 - l.lag)), len = b - a;
        return len > 0.002 ? <path key={i} d={l.d} pathLength={1} stroke={l.c} strokeWidth={l.w} strokeDasharray={`${len} 3`} strokeDashoffset={-a} /> : null;
      })}
    </g>
  );
};
