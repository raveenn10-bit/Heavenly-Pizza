import { ATLAS_GRID, BASE_MARGIN, LAYOUT, PIECES, SIZE_SCALE, isShown } from "@/lib/studioLayout";

/** Layered photographs seen from above. Shown while the 3D view loads, and instead of it where WebGL is missing or slow. */
export default function Pizza2D({ toppings, size, crust, spice }: { toppings: string[]; size: string; crust: string; spice: string }) {
  const s = SIZE_SCALE[size];
  return (
    <div className="grid h-full w-full place-items-center overflow-hidden [container-type:size]">
      <div className="relative aspect-square w-[min(92cqw,92cqh)] transition-transform duration-700 ease-out" style={{ transform: `scale(${s})` }}>
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,transparent_88%,rgba(20,8,2,.55)),repeating-linear-gradient(94deg,#5E3A25_0_7px,#6B442C_9px_15px,#563320_18px_22px,#643F29_27px)] shadow-[0_24px_60px_rgba(0,0,0,.6)]" />
        <div className="absolute inset-[6.5%]">
          <div className="absolute inset-0 rounded-full bg-cover bg-center shadow-[0_8px_20px_rgba(0,0,0,.55)] transition-[filter] duration-500"
            style={{ backgroundImage: "url(/images/studio/base.webp)", backgroundSize: `${BASE_MARGIN * 100}%`, filter: spice === "nai-miris" ? "saturate(1.25) hue-rotate(-6deg)" : crust === "cheese-burst" ? "brightness(1.08)" : undefined }} />
          {LAYOUT.map((p, i) => {
            const on = isShown(p, toppings, size, crust);
            const w = (PIECES[p.kind].size * p.scale * 50) / s;
            const c = PIECES[p.kind].v[p.variant].c;
            return (
              <span key={i} className="absolute transition-[opacity,transform] duration-500 ease-out"
                style={{
                  width: `${w}%`, aspectRatio: 1, left: `${50 + p.x * 50 - w / 2}%`, top: `${50 + p.z * 50 - w / 2}%`, zIndex: Math.ceil(p.layer) + 1, opacity: on ? 1 : 0,
                  transform: `rotate(${-p.turn}rad) scale(${on ? 1 : 1.5})`, transitionDelay: on ? `${p.order * 260}ms` : "0ms",
                  backgroundImage: "url(/images/studio/toppings.webp)", backgroundSize: `${ATLAS_GRID * 100}%`,
                  backgroundPosition: `${((c % ATLAS_GRID) / (ATLAS_GRID - 1)) * 100}% ${(Math.floor(c / ATLAS_GRID) / (ATLAS_GRID - 1)) * 100}%`,
                  filter: p.kind === "melt" ? undefined : "drop-shadow(0 2px 2px rgba(20,8,2,.65))",
                }} />
            );
          })}
        </div>
      </div>
    </div>
  );
}
