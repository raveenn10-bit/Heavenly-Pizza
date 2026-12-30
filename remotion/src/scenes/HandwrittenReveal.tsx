import { AbsoluteFill, useCurrentFrame } from "remotion";
import data from "../data/lettering.json";
import { P, Ribbon } from "../Ribbon";
import { at, C, IO, LINEAR, useFrameBox } from "../theme";

/** Every pen stroke gets a slice of the writing time in proportion to its length */
const WRITE = [58.5, 81] as const;
const TOTAL = data.words.flatMap((w) => w.letters).flatMap((l) => l.s).reduce((n, s) => n + s.len + 90, 0);
let run = 0;
const WORDS = data.words.map((w) => ({
  w: w.w,
  letters: w.letters.map((l) => ({ ...l, s: l.s.map((s) => { const a = run; run += s.len + 90; return { ...s, a: a / TOTAL, b: (run - 45) / TOTAL }; }) })),
}));

export const HandwrittenReveal = () => {
  const f = useCurrentFrame();
  const { w, h, u, wide, tall } = useFrameBox();
  const pen = at(f, WRITE[0], WRITE[1], 0, 1, (x) => x * 0.8 + 0.2 * IO(x));
  // One line when there is room, two when the frame is upright
  const gap = 230, line = 1010, full = WORDS[0].w + gap + WORDS[1].w;
  const k = wide ? (w * 0.68) / full : (w * (tall ? 0.74 : 0.84)) / WORDS[0].w;
  const at0: P[] = wide ? [[(w - full * k) / 2, h * 0.52], [(w - full * k) / 2 + (WORDS[0].w + gap) * k, h * 0.52]] : [[(w - WORDS[0].w * k) / 2, h * 0.47], [w / 2 - WORDS[1].w * k * 0.42, h * 0.47 + line * k]];
  const uy = wide ? h * 0.69 : at0[1][1] + 420 * k, x0 = wide ? w * 0.22 : w * (tall ? 0.19 : 0.16), x1 = wide ? w * 0.78 : w * (tall ? 0.82 : 0.86), a = 26 * u;
  const under: P[] = [[x0, uy + a], [x0 + (x1 - x0) * 0.4, uy - a * 0.5], [x1, uy - a * 1.4], [x1 - (x1 - x0) * 0.24, uy + a * 0.9], [x0 + (x1 - x0) * 0.34, uy + a * 2], [x0 + (x1 - x0) * 0.6, uy + a * 2.7], [x1 - (x1 - x0) * 0.1, uy + a * 1.7]];
  const out = at(f, 88, 98, 0, 1, IO);
  return (
    <AbsoluteFill style={{ scale: String(1.04 - at(f, 58, 90, 0, 0.04, LINEAR) - out * 0.45), opacity: f < 58 ? 0 : 1 }}>
      <svg width={w} height={h} style={{ overflow: "visible", filter: `drop-shadow(0 ${7 * u}px ${9 * u}px rgba(30,6,2,.45))` }}>
        <defs>
          {WORDS.flatMap((word, wi) => word.letters.map((l, li) => (
            <mask key={`${wi}${li}`} id={`p${wi}-${li}`} maskUnits="userSpaceOnUse" x={-600} y={-1300} width={3000} height={2400}>
              <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
                {l.s.map((s, i) => {
                  const t = Math.min(1, Math.max(0, (pen - s.a) / (s.b - s.a)));
                  return t > 0 ? <path key={i} d={s.d} strokeWidth={s.w} strokeDasharray={`${s.len * t + (t === 1 ? 50 : 0)} 9999`} strokeDashoffset={0} /> : null;
                })}
              </g>
            </mask>
          )))}
        </defs>
        {WORDS.map((word, wi) => (
          <g key={wi} transform={`translate(${at0[wi][0]} ${at0[wi][1]}) scale(${k})`} fill={C.ivory}>
            {word.letters.map((l, li) => <g key={li} transform={`translate(${l.x} 0)`} mask={`url(#p${wi}-${li})`}><path d={l.d} transform="scale(1 -1)" /></g>)}
          </g>
        ))}
        <Ribbon points={under} width={17 * u} bristles={6} seed={5} dry={0.9} shade={0.3} color={C.gold} head={at(f, 79, 88, 0, 1, IO)} />
        {/* finishing flick */}
        {[-34, 2, 38].map((d, i) => {
          const r = (d * Math.PI) / 180, X = wide ? w * 0.848 : w * (tall ? 0.8 : 0.86), Y = wide ? h * 0.36 : at0[1][1] - 560 * k, t = at(f, 84 + i, 89 + i), R = [28, 82].map((v) => v * u);
          return t > 0 ? <line key={i} x1={X + Math.cos(r) * R[0]} y1={Y + Math.sin(r) * R[0]} x2={X + Math.cos(r) * (R[0] + (R[1] - R[0]) * t)} y2={Y + Math.sin(r) * (R[0] + (R[1] - R[0]) * t)} stroke={C.orange} strokeWidth={9 * u} strokeLinecap="round" /> : null;
        })}
      </svg>
    </AbsoluteFill>
  );
};
