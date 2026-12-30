import pieces from "@/data/studio-pieces.json";

/** Photo cutouts packed 8 by 8 in toppings.webp. h is a 25x25 height map of the piece. */
type Kind = keyof typeof pieces;
export const PIECES = pieces as Record<Kind, { size: number; th: number; v: { c: number; h: string }[] }>;
export const ATLAS_GRID = 8;
/** The photo reaches a little past the pizza's edge */
export const BASE_MARGIN = 1.03;
export const SIZE_SCALE: Record<string, number> = { regular: 0.8, medium: 0.9, large: 1 };

const RECIPE: Record<string, [Kind, number][]> = {
  mozzarella: [["melt", 13]],
  "salami-sausage": [["salami", 8], ["sausage", 5]],
  "devilled-chicken": [["devilled", 12]],
  "tandoori-chicken": [["tandoori", 11]],
  "prawns-cuttlefish": [["prawn", 7], ["squid", 5]],
  pineapple: [["pineapple", 11]],
  "olives-mushroom": [["mushroom", 7], ["olive", 11]],
  "onion-pepper": [["onion", 9], ["green", 5], ["red", 5]],
  "nai-miris": [["chilli", 13]],
};

export interface Placed {
  topping: string;
  kind: Kind;
  variant: number;
  x: number;
  z: number;
  turn: number;
  scale: number;
  /** Drops off the pizza first when the size gets smaller, 0 to 1 */
  order: number;
  /** Stacking order, low to high */
  layer: number;
}

const BURST = "cheese-burst";

/**
 * Every piece has one fixed place, chosen for the largest gap to the pieces already set.
 * Toppings therefore never move when another one is added, and any mix stays evenly spread.
 */
export const LAYOUT: Placed[] = (() => {
  let seed = 20261230;
  const r = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
  const queue: { topping: string; kind: Kind; i: number; n: number; layer: number }[] = [];
  Object.entries(RECIPE).forEach(([topping, kinds], layer) =>
    kinds.forEach(([kind, n]) => { for (let i = 0; i < n; i++) queue.push({ topping, kind, i, n, layer }); })
  );
  queue.sort((a, b) => a.i / a.n - b.i / b.n || a.layer - b.layer);
  const out: Placed[] = [];
  for (const q of queue) {
    const size = PIECES[q.kind].size;
    let best = { x: 0, z: 0, gap: -1e9 };
    for (let t = 0; t < 140; t++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * (0.8 - size * 0.42);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      let gap = 1e9;
      for (const o of out) {
        // melted cheese lies underneath, so it only needs room from other melted cheese
        if ((o.kind === "melt") !== (q.kind === "melt")) continue;
        const mine = o.topping === q.topping ? 1.9 : 1;
        gap = Math.min(gap, Math.hypot(o.x - x, o.z - z) / mine - (PIECES[o.kind].size + size) * 0.36);
      }
      if (gap > best.gap) best = { x, z, gap };
    }
    out.push({ topping: q.topping, kind: q.kind, variant: q.i % PIECES[q.kind].v.length, x: best.x, z: best.z, turn: r() * Math.PI * 2, scale: 0.9 + r() * 0.2, order: (q.i + 0.5) / q.n, layer: q.layer });
  }
  // Cheese Burst: melted cheese escaping along the inside of the crust
  for (let i = 0; i < 19; i++) {
    const a = (i / 19) * Math.PI * 2 + (r() - 0.5) * 0.16, d = 0.775 + r() * 0.035;
    out.push({ topping: BURST, kind: "melt", variant: i % PIECES.melt.v.length, x: Math.cos(a) * d, z: Math.sin(a) * d, turn: r() * Math.PI * 2, scale: 0.78 + r() * 0.3, order: 0, layer: 0.5 });
  }
  return out;
})();

export const isShown = (p: Placed, toppings: string[], size: string, crust: string) =>
  (p.topping === BURST ? crust === BURST : toppings.includes(p.topping)) && p.order <= SIZE_SCALE[size] ** 2;
