"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LayoutGrid, Leaf, List, Plus, Search, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CATEGORIES, CategoryId, MENU, MenuItem, PIZZA_TIERS, PizzaTier, itemsIn, priceLabel, summary } from "@/data/menu";
import { SERVICE_CHARGE_NOTICE } from "@/data/site";
import Food from "./Food";

const sizesText = (i: MenuItem) => {
  if (!i.options) return "";
  if (i.category === "pizza") return "Medium or Large";
  return i.options[0].label.includes("persons") ? "For 2 or 4" : i.options.length > 2 ? "Basmati or Keeri Samba" : "Basmati, 2 sizes";
};

function Card({ item, list }: { item: MenuItem; list: boolean }) {
  const { setDetail } = useCart();
  return (
    <li className="scroll-card">
      <button type="button" onClick={() => setDetail({ slug: item.slug })} aria-label={`${item.name}, ${priceLabel(item)}. ${item.options || item.addons ? "Customize and order" : "View details"}`}
        className={`group flex h-full w-full overflow-hidden rounded-card border border-charcoal/10 bg-white text-left transition duration-300 ease-out hover:border-charcoal/20 hover:shadow-lift ${list ? "flex-row" : "flex-col"}`}>
        <span className={`relative block shrink-0 overflow-hidden ${list ? "w-28 self-stretch sm:w-36" : "aspect-square w-full"}`}>
          <Food item={item} sizes={list ? "144px" : "(min-width:1024px) 270px, (min-width:768px) 33vw, 50vw"} className="zoom" />
        </span>
        <span className={`flex flex-1 flex-col p-3 sm:p-4 ${list ? "min-h-[104px] justify-center" : ""}`}>
          <span className="flex items-start justify-between gap-1.5 text-[15px] font-bold leading-snug sm:text-[17px]">{item.name}{item.tags?.includes("veg") && <Leaf size={16} className="mt-1 shrink-0 text-[#4B7A3A]" aria-label="Vegetarian" />}</span>
          <span className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-stone">{summary(item)}</span>
          <span className={`flex items-end justify-between gap-2 ${list ? "mt-1.5" : "mt-auto pt-3"}`}>
            <span className="leading-tight"><span className="block whitespace-nowrap font-bold tabular-nums text-burgundy sm:text-base">{priceLabel(item).split("From ").map((t, i, a) => (i < a.length - 1 ? <span key="f" className="mr-1 text-[12.5px] font-medium text-stone">From</span> : t))}</span><span className="text-[12.5px] text-stone">{sizesText(item)}</span></span>
            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-burgundy text-white transition group-hover:bg-burgundy-dark"><Plus size={18} /></span>
          </span>
        </span>
      </button>
    </li>
  );
}

const chip = "min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 text-[14.5px] font-semibold transition";

export default function MenuBrowser({ initial = "all", heading }: { initial?: CategoryId | "all"; heading?: React.ReactNode }) {
  const [cat, setCat] = useState<CategoryId | "all">(initial);
  const [tier, setTier] = useState<PizzaTier | "veg" | null>(null);
  const [query, setQuery] = useState("");
  const [list, setList] = useState(false);
  const tabs = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = tabs.current;
    const on = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && on) row.scrollTo({ left: on.offsetLeft - row.clientWidth / 2 + on.clientWidth / 2, behavior: "smooth" });
  }, [cat]);

  const q = query.trim().toLowerCase();
  const items = useMemo(() => MENU.filter((i) => {
    if (q) return [i.name, i.category, i.tier, i.description, ...(i.ingredients ?? [])].join(" ").toLowerCase().includes(q);
    if (cat !== "all" && i.category !== cat) return false;
    return cat !== "pizza" || !tier || (tier === "veg" ? !!i.tags?.includes("veg") : i.tier === tier);
  }), [q, cat, tier]);

  const choose = (id: CategoryId | "all") => {
    setCat(id); setTier(null); setQuery("");
    const y = top.current!.getBoundingClientRect().top;
    if (y < 0) scrollTo({ top: scrollY + y - 76, behavior: "smooth" });
  };
  const groups = cat === "all" && !q ? CATEGORIES.map((c) => ({ c, items: itemsIn(c.id) })) : [{ c: null, items }];

  return (
    <section id="menu" className="wrap pb-20 pt-12 sm:pb-28" aria-label="Menu">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>{heading}</div>
        <div className="flex items-center gap-2">
          <label className="relative flex-1 md:w-72"><span className="sr-only">Search the menu</span>
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search dishes or ingredients" className="min-h-[48px] w-full rounded-full border border-charcoal/20 bg-white pl-11 pr-4 text-base placeholder:text-stone" />
          </label>
          <button type="button" onClick={() => setList(!list)} aria-label={list ? "Show as grid" : "Show as list"} className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-charcoal/20 bg-white">{list ? <LayoutGrid size={19} /> : <List size={20} />}</button>
        </div>
      </div>

      <div ref={top} />
      <div className="sticky top-[68px] z-20 -mx-4 mt-5 bg-ivory py-2.5 sm:-mx-8 lg:top-[76px] lg:-mx-14">
        <div ref={tabs} role="group" aria-label="Menu categories" className="no-bar relative flex gap-1.5 overflow-x-auto px-4 sm:px-8 lg:px-14">
          {[{ id: "all" as const, name: "All" }, ...CATEGORIES].map((c) => (
            <button key={c.id} type="button" aria-pressed={!q && cat === c.id} onClick={() => choose(c.id)} className={`${chip} ${!q && cat === c.id ? "bg-burgundy text-white" : "bg-ivory-deep hover:bg-[#E7DECD]"}`}>
              {c.name} <span className="ml-0.5 font-medium opacity-75">{c.id === "all" ? MENU.length : itemsIn(c.id).length}</span>
            </button>
          ))}
        </div>
      </div>
      {cat === "pizza" && !q && (
        <div role="group" aria-label="Pizza range" className="no-bar -mx-4 mt-2 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {([null, ...PIZZA_TIERS, "veg"] as const).map((t) => (
            <button key={t ?? "any"} type="button" aria-pressed={tier === t} onClick={() => setTier(t)} className={`${chip} border ${tier === t ? "border-charcoal bg-charcoal text-white" : "border-charcoal/20 hover:border-charcoal/50"}`}>{t === null ? "All pizzas" : t === "veg" ? "Vegetarian" : t}</button>
          ))}
        </div>
      )}
      <p className="sr-only" role="status">{items.length} items shown</p>

      {groups.map(({ c, items }) => (
        <div key={c?.id ?? "one"} className="mt-6">
          {c && <h2 className="mb-4 mt-10 text-[24px] sm:text-[28px]">{c.name}</h2>}
          <ul key={`${cat}-${tier}-${q}`} className={list ? "grid gap-3 md:grid-cols-2 xl:grid-cols-3" : "grid grid-cols-1 gap-3 xs:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"}>
            {items.map((i) => <Card key={i.slug} item={i} list={list} />)}
          </ul>
        </div>
      ))}
      {items.length === 0 && (
        <div className="py-16 text-center">
          <p className="font-serif text-2xl">No dish matches “{query}”</p>
          <p className="mt-1 text-stone">Try an ingredient such as prawns or cheese.</p>
          <button type="button" onClick={() => setQuery("")} className="btn-line mt-5"><X size={17} />Clear search</button>
        </div>
      )}
      <p className="mt-8 text-stone">{SERVICE_CHARGE_NOTICE}</p>
    </section>
  );
}
