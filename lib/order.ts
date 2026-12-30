import { MenuOption, formatLKR, getItem, itemPhoto } from "@/data/menu";
import { OrderMode, SERVICE_CHARGE_APPLIES, SERVICE_CHARGE_RATE, SITE } from "@/data/site";
import { StudioConfig, describeStudio } from "@/data/studio";

/** What the guest chose. Names and prices are always looked up, never stored. */
export interface CartLine {
  key: string;
  qty: number;
  slug?: string;
  option?: string;
  addons?: string[];
  studio?: StudioConfig;
}

export const MAX_QTY = 50;

export const menuLine = (slug: string, option?: MenuOption, addons: MenuOption[] = [], qty = 1): CartLine => {
  const names = addons.map((a) => a.label).sort();
  return { key: [slug, option?.label, ...names].filter(Boolean).join("|"), slug, option: option?.label, addons: names, qty };
};

export const studioLine = (studio: StudioConfig, qty = 1): CartLine => ({
  key: `studio|${studio.size}|${studio.crust}|${studio.spice}|${[...studio.toppings].sort().join("+")}`,
  studio,
  qty,
});

export function resolveLine(line: CartLine) {
  if (line.studio) {
    const s = describeStudio(line.studio);
    return { name: "Slice Studio Pizza", details: s.details, extras: [] as MenuOption[], unit: s.price, photo: "/images/studio/thumbs/pizza.webp" as string | undefined };
  }
  const item = getItem(line.slug!);
  const option = item.options?.find((o) => o.label === line.option);
  if (item.options && !option) throw new Error("Unknown option");
  const extras = (item.addons ?? []).filter((a) => line.addons?.includes(a.label));
  return {
    name: item.name,
    details: option ? [option.label] : [],
    extras,
    unit: (option?.price ?? item.price) + extras.reduce((s, a) => s + a.price, 0),
    photo: itemPhoto(item, option),
  };
}

export const isValidLine = (line: CartLine): boolean => {
  try {
    resolveLine(line);
    return Number.isInteger(line.qty) && line.qty > 0 && line.qty <= MAX_QTY && typeof line.key === "string";
  } catch {
    return false;
  }
};

export const serviceCharge = (subtotal: number, mode: OrderMode) =>
  SERVICE_CHARGE_APPLIES[mode] ? Math.round(subtotal * SERVICE_CHARGE_RATE) : 0;

export function totals(lines: CartLine[], mode: OrderMode) {
  const subtotal = lines.reduce((s, l) => s + resolveLine(l).unit * l.qty, 0);
  const service = serviceCharge(subtotal, mode);
  return { subtotal, service, total: subtotal + service };
}

export function orderMessage(lines: CartLine[], mode: OrderMode, name: string, note: string) {
  const t = totals(lines, mode);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const rows = lines.map((l, i) => {
    const r = resolveLine(l);
    return [
      `*${i + 1}. ${r.name} x ${l.qty}*`,
      ...r.details.map((d) => `- ${d}`),
      ...r.extras.map((e) => `- ${e.label} (+${formatLKR(e.price)})`),
      l.qty > 1 ? `${l.qty} x ${formatLKR(r.unit)} = ${formatLKR(r.unit * l.qty)}` : formatLKR(r.unit),
    ].join("\n");
  });
  const who = [
    `Order type: *${mode}*`,
    `Name: ${name.trim()}`,
    note.trim() && `${mode === "Delivery" ? "Delivery address" : "Note"}: ${note.trim()}`,
  ];
  const sums = [
    `Subtotal: ${formatLKR(t.subtotal)}`,
    t.service > 0 && `Service charge (10%): ${formatLKR(t.service)}`,
    `*TOTAL: ${formatLKR(t.total)}*`,
    mode === "Delivery" && "Delivery fee: please confirm",
  ];
  const block = (list: (string | false)[]) => list.filter(Boolean).join("\n");
  return [
    "*NEW ORDER - HEAVENLY PIZZA*",
    block(who),
    `*Items (${count})*`,
    ...rows,
    block(sums),
    "Please confirm my order. Thank you!",
  ].join("\n\n");
}

export const whatsappLink = (message: string) => `${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
