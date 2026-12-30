/** Slice Studio options and prices. Kept separate from the printed menu on purpose. */
export interface StudioOption {
  id: string;
  name: string;
  note?: string;
  price: number;
}

export const SIZES: StudioOption[] = [
  { id: "regular", name: 'Regular 8"', note: "4 slices", price: 990 },
  { id: "medium", name: 'Medium 10"', note: "6 slices", price: 1350 },
  { id: "large", name: 'Large 12"', note: "8 slices", price: 1650 },
];
export const CRUSTS: StudioOption[] = [
  { id: "hand-tossed", name: "Hand-Tossed Olive Oil", note: "Brushed with olive oil", price: 0 },
  { id: "garlic-herb", name: "Crispy Garlic Herb", note: "Thin, with garlic and herbs", price: 100 },
  { id: "cheese-burst", name: "Molten Cheese Burst", note: "Cheese-filled edge", price: 350 },
];
export const SPICES: StudioOption[] = [
  { id: "mild", name: "Mild Italian", note: "Tomato, garlic and basil", price: 0 },
  { id: "devilled", name: "Galle Devilled Sweet-Heat", note: "Sweet, tangy and warm", price: 0 },
  { id: "nai-miris", name: "Fiery Nai Miris", note: "Extra hot", price: 0 },
];
export const TOPPINGS: StudioOption[] = [
  { id: "devilled-chicken", name: "Devilled Chicken", price: 200 },
  { id: "tandoori-chicken", name: "Tandoori Chicken", price: 200 },
  { id: "prawns-cuttlefish", name: "Ocean Prawns & Cuttlefish", price: 320 },
  { id: "salami-sausage", name: "Salami & Sausage", price: 180 },
  { id: "mozzarella", name: "Extra Mozzarella", price: 250 },
  { id: "olives-mushroom", name: "Olives & Mushroom", price: 150 },
  { id: "pineapple", name: "Pineapple", price: 120 },
  { id: "nai-miris", name: "Fresh Nai Miris", price: 100 },
  { id: "onion-pepper", name: "Onion & Bell Pepper", price: 0 },
];

export interface StudioConfig {
  size: string;
  crust: string;
  spice: string;
  toppings: string[];
}
export const DEFAULT_STUDIO: StudioConfig = {
  size: "large",
  crust: "hand-tossed",
  spice: "devilled",
  toppings: ["devilled-chicken", "onion-pepper"],
};

const pick = (list: StudioOption[], id: string) => list.find((o) => o.id === id) ?? list[0];

export function describeStudio(c: StudioConfig) {
  const size = pick(SIZES, c.size);
  const crust = pick(CRUSTS, c.crust);
  const spice = pick(SPICES, c.spice);
  const toppings = TOPPINGS.filter((t) => c.toppings.includes(t.id));
  return {
    size,
    crust,
    spice,
    toppings,
    price: size.price + crust.price + toppings.reduce((sum, t) => sum + t.price, 0),
    details: [
      size.name,
      `${crust.name} crust`,
      spice.name,
      toppings.length ? toppings.map((t) => t.name).join(", ") : "Cheese only",
    ],
  };
}
