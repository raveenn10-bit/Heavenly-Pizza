"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { getItem, priceLabel } from "@/data/menu";
import Food from "./Food";

const DRINKS = ["blue-lagoon", "virgin-mojito", "strawberry-mojito", "mango-smoothie", "caramel-bubble-tea", "chocolate-bubble-tea", "strawberry-milkshake", "passion-fruit-juice"];

const SPEED = 34; // pixels a second
const REST = 3000; // how long it waits after someone touches it

export default function Beverages() {
  const track = useRef<HTMLUListElement>(null);
  const hold = useRef(0);
  const [playing, setPlaying] = useState(true);
  const { setDetail } = useCart();

  /** Width of one full set. The second set is a copy, so jumping back by this much is invisible. */
  const lap = () => {
    const c = track.current!.children as HTMLCollectionOf<HTMLElement>;
    return c[DRINKS.length].offsetLeft - c[0].offsetLeft;
  };

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const el = track.current!;
    let raf = 0, prev = 0, x = el.scrollLeft, over = false;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (over || now < hold.current) x = el.scrollLeft;
      else {
        x += SPEED * dt;
        const w = lap();
        if (x >= w) x -= w;
        el.scrollLeft = x;
      }
      raf = requestAnimationFrame(step);
    };
    const rest = () => { hold.current = performance.now() + REST; };
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") over = true; };
    const leave = () => { over = false; };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { prev = performance.now(); raf = requestAnimationFrame(step); } });
    io.observe(el);
    const events = ["touchstart", "touchmove", "touchend", "wheel", "focusin"] as const;
    events.forEach((n) => el.addEventListener(n, rest, { passive: true }));
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      events.forEach((n) => el.removeEventListener(n, rest));
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, [playing]);

  const go = (d: number) => {
    const el = track.current!, w = lap();
    hold.current = performance.now() + REST;
    if (d < 0 && el.scrollLeft < el.clientWidth) el.scrollLeft += w;
    if (d > 0 && el.scrollLeft >= w) el.scrollLeft -= w;
    el.scrollBy({ left: d * el.clientWidth * 0.6, behavior: "smooth" });
  };
  const arrow = "h-12 w-12 place-items-center rounded-full border border-charcoal/25 transition hover:border-charcoal";

  return (
    <section className="overflow-hidden bg-ivory-deep py-12 sm:py-16" aria-labelledby="drinks">
      <div className="wrap flex flex-wrap items-end justify-between gap-4">
        <h2 id="drinks" className="text-section" data-words>Refresh Your Moments</h2>
        <div className="flex items-center gap-2">
          <Link href="/menu/mocktails" className="btn-line">See all drinks</Link>
          <button type="button" onClick={() => { hold.current = 0; setPlaying(!playing); }} aria-label={playing ? "Stop the drinks moving" : "Let the drinks move"} className={`${arrow} grid`}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
          <button type="button" onClick={() => go(-1)} aria-label="Previous drinks" className={`${arrow} hidden sm:grid`}><ChevronLeft size={20} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next drinks" className={`${arrow} hidden sm:grid`}><ChevronRight size={20} /></button>
        </div>
      </div>
      <ul ref={track} className="no-bar relative mt-6 flex gap-3 overflow-x-auto px-4 sm:gap-4 sm:px-8 lg:px-14">
        {[...DRINKS, ...DRINKS, ...DRINKS].map((slug, i) => {
          const item = getItem(slug), copy = i >= DRINKS.length;
          return (
            <li key={i} aria-hidden={copy || undefined} className="w-[40vw] shrink-0 sm:w-[180px] lg:w-[200px]">
              <button type="button" tabIndex={copy ? -1 : undefined} onClick={() => setDetail({ slug })} className="group block w-full text-left">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-card bg-charcoal"><Food item={item} sizes="260px" className="zoom" /></span>
                <span className="mt-2.5 block font-serif text-[16px] font-semibold leading-tight">{item.name}</span>
                <span className="mt-0.5 block text-[14.5px] font-semibold text-burgundy">{priceLabel(item)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
