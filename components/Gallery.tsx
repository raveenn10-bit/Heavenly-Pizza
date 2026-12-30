"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import Dialog from "./Dialog";

const m = (p: string) => `/images/menu/${p}.webp`;
const SHOTS: { src: string; alt: string; span: string; video?: string }[] = [
  { src: "/images/gallery/heavenly-pizza-galle-entrance.webp", alt: "The entrance and counter of Heavenly Pizza in Galle at night", span: "col-span-2 row-span-2" },
  { src: "/images/gallery/heavenly-pizza-garden-seating.webp", alt: "Garden benches under a lit tree", span: "row-span-2" },
  { src: "/images/gallery/fried-rice-with-egg.webp", alt: "Fried rice topped with a fried egg, as served in the restaurant", span: "" },
  { src: "/images/gallery/heavenly-pizza-film.webp", alt: "Play the Heavenly Pizza film", span: "", video: "/videos/heavenly-pizza-film.mp4" },
  { src: "/images/gallery/pizza-cheese-pull.webp", alt: "A slice lifted from a pizza with melted cheese", span: "col-span-2" },
  { src: "/images/gallery/heavenly-pizza-indoor-dining.webp", alt: "The indoor dining room with pendant lamps and a green counter", span: "row-span-2" },
  { src: m("mocktails/blue-lagoon"), alt: "Blue Lagoon mocktail", span: "" },
  { src: "/images/gallery/fried-rice-chicken-plate.webp", alt: "Fried rice with glazed chicken and egg, as served in the restaurant", span: "" },
  { src: "/images/gallery/pizza-dough.webp", alt: "Pizza dough being stretched by hand", span: "col-span-2" },
  { src: m("desserts/lava-cake"), alt: "Chocolate lava cake", span: "" },
  { src: m("kottu/seafood-cheese-kottu"), alt: "Seafood cheese kottu", span: "col-span-2 md:col-span-1" },
];

export default function Gallery({ level = "h2" }: { level?: "h1" | "h2" }) {
  const H = level;
  const [at, setAt] = useState<number | null>(null);
  const last = useRef(0);
  if (at !== null) last.current = at;
  const shot = SHOTS[last.current];
  const x0 = useRef(0);
  const step = (d: number) => setAt((i) => (i === null ? i : (i + d + SHOTS.length) % SHOTS.length));
  useEffect(() => {
    if (at === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [at]);
  const arrow = "absolute top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-charcoal";
  return (
    <section id="gallery" className="wrap py-16 sm:py-24">
      <H className="text-section" data-rise>From our kitchen and garden</H>
      <div className="mt-8 grid grid-flow-dense auto-rows-[42vw] grid-cols-2 gap-3 sm:gap-4 md:auto-rows-[21vw] md:grid-cols-4 2xl:auto-rows-[300px]" data-stagger>
        {SHOTS.map((s, i) => (
          <button key={s.src} type="button" onClick={() => setAt(i)} aria-label={s.video ? s.alt : `View photo: ${s.alt}`} className={`group relative overflow-hidden rounded-card bg-ivory-deep ${s.span}`}>
            <Image src={s.src} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="zoom object-cover" />
            {s.video && <span className="absolute inset-0 grid place-items-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-white text-burgundy"><Play size={22} fill="currentColor" /></span></span>}
          </button>
        ))}
      </div>
      <Dialog open={at !== null} onClose={() => setAt(null)} label="Photo viewer" className="h-[100dvh] w-screen bg-charcoal text-white">
        <button type="button" onClick={() => setAt(null)} aria-label="Close photo viewer" className="absolute right-4 top-4 z-10 grid h-12 w-12 place-items-center rounded-full bg-white text-charcoal"><X size={20} /></button>
        <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`${arrow} left-3 sm:left-6`}><ChevronLeft /></button>
        <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`${arrow} right-3 sm:right-6`}><ChevronRight /></button>
        <figure className="flex h-full touch-pan-y flex-col" onTouchStart={(e) => (x0.current = e.touches[0].clientX)} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - x0.current; if (Math.abs(d) > 45) step(d < 0 ? 1 : -1); }}>
          <div key={shot.src} className="card-in relative m-4 flex-1 sm:mx-24 sm:mt-8">
            {at !== null && (shot.video ? <video src={shot.video} controls autoPlay muted playsInline className="h-full w-full object-contain" /> : <Image src={shot.src} alt={shot.alt} fill sizes="100vw" className="object-contain" />)}
          </div>
          <figcaption className="px-6 pb-8 text-center text-white/80" aria-live="polite">{shot.video ? "The Heavenly Pizza film" : shot.alt}</figcaption>
        </figure>
      </Dialog>
    </section>
  );
}
