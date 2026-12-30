"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { getItem, priceLabel } from "@/data/menu";
import Food from "./Food";

const DRINKS = ["blue-lagoon", "virgin-mojito", "strawberry-mojito", "mango-smoothie", "caramel-bubble-tea", "chocolate-bubble-tea", "strawberry-milkshake", "passion-fruit-juice"];

export default function Beverages() {
  const track = useRef<HTMLUListElement>(null);
  const { setDetail } = useCart();
  const go = (d: number) => track.current!.scrollBy({ left: d * track.current!.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "grid h-12 w-12 place-items-center rounded-full border border-charcoal/25 transition hover:border-charcoal";
  return (
    <section className="overflow-hidden bg-ivory-deep py-16 sm:py-24" aria-labelledby="drinks">
      <div className="wrap flex flex-wrap items-end justify-between gap-5" data-rise>
        <h2 id="drinks" className="text-section">Refresh Your Moments</h2>
        <div className="flex items-center gap-2">
          <Link href="/menu/mocktails" className="btn-line">See all drinks</Link>
          <button type="button" onClick={() => go(-1)} aria-label="Previous drinks" className={`${arrow} hidden sm:grid`}><ChevronLeft size={20} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next drinks" className={`${arrow} hidden sm:grid`}><ChevronRight size={20} /></button>
        </div>
      </div>
      <ul ref={track} data-stagger className="no-bar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 sm:scroll-px-8 sm:px-8 lg:scroll-px-14 lg:px-14 min-[1440px]:px-[calc((100vw-1440px)/2+56px)]">
        {DRINKS.map((slug) => {
          const item = getItem(slug);
          return (
            <li key={slug} className="w-[62vw] shrink-0 snap-start sm:w-[270px] lg:w-[310px]">
              <button type="button" onClick={() => setDetail({ slug })} className="group block w-full text-left">
                <span className="relative block aspect-[3/4] overflow-hidden rounded-feature bg-[#DDD0BD]"><Food item={item} sizes="420px" className="zoom" /></span>
                <span className="mt-3 flex items-baseline justify-between gap-3"><span className="font-serif text-[19px] font-semibold">{item.name}</span><span className="whitespace-nowrap font-semibold text-burgundy">{priceLabel(item)}</span></span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
