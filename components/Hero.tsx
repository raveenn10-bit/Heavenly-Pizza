"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onOpen } from "@/lib/intro";
import { SITE } from "@/data/site";

/** Slow embers over the photograph. Stops when off screen. */
function Embers() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = c.getContext("2d")!;
    let raf = 0;
    const size = () => { c.width = c.clientWidth; c.height = c.clientHeight; };
    size();
    const bits = Array.from({ length: innerWidth < 768 ? 14 : 30 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.5, v: 0.0005 + Math.random() * 0.0011, p: Math.random() * 6 }));
    const draw = (t: number) => {
      g.clearRect(0, 0, c.width, c.height);
      for (const b of bits) {
        b.y -= b.v;
        if (b.y < -0.02) { b.y = 1.02; b.x = Math.random(); }
        g.globalAlpha = 0.65 * Math.max(0, Math.sin(b.y * 3.14)) * (0.6 + 0.4 * Math.sin(t / 400 + b.p));
        g.fillStyle = "#F0A35A";
        g.beginPath();
        g.arc((b.x + Math.sin(t / 2600 + b.p) * 0.012) * c.width, b.y * c.height, b.r, 0, 7);
        g.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(draw); });
    io.observe(c);
    addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // held until the brand film lifts
      const enter = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
        .from("[data-word]", { yPercent: 115, rotate: 3, duration: 1.2, stagger: 0.09 }, 0.1)
        .from("[data-in]", { y: 22, autoAlpha: 0, duration: 0.9, stagger: 0.1 }, 0.55);
      const settle = gsap.fromTo(photo.current, { scale: 1.12 }, { scale: 1.03, duration: 2.6, ease: "power3.out", paused: true });
      gsap.to("[data-arrow]", { y: 7, repeat: -1, yoyo: true, duration: 1.1, ease: "sine.inOut" });
      return onOpen(() => { enter.play(); settle.play(); });
    });
    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
      const x = gsap.quickTo(photo.current, "x", { duration: 1.4, ease: "power3" });
      const y = gsap.quickTo(photo.current, "y", { duration: 1.4, ease: "power3" });
      const move = (e: PointerEvent) => { x((e.clientX / innerWidth - 0.5) * -22); y((e.clientY / innerHeight - 0.5) * -14); };
      addEventListener("pointermove", move);
      return () => removeEventListener("pointermove", move);
    });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // leaving the hero: the photo sinks slower than the page and the words let go first
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-sink]", { yPercent: 16, ease: "none", scrollTrigger: st });
      gsap.to("[data-leave]", { y: -70, opacity: 0, ease: "none", scrollTrigger: { ...st, end: "70% top" } });
    });
    return () => mm.revert();
  }, []);
  return (
    <section ref={root} className="relative flex min-h-[620px] flex-col justify-end overflow-hidden bg-[#0D0A09] text-white [height:calc(100svh-62px)] md:h-[100svh]">
      <div data-sink className="absolute inset-0"><div ref={photo} className="absolute inset-0">
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/hero/pizza-cheese-pull-mobile.webp" />
          <img src="/images/hero/pizza-cheese-pull.webp" alt="A slice of pizza lifted from the board, trailing melted cheese" fetchPriority="high" className="h-[72%] w-full object-cover object-[60%_center] md:h-full" />
        </picture>
      </div></div>
      <div className="absolute inset-0 bg-[linear-gradient(to_top,#0D0A09_30%,rgba(13,10,9,.35)_60%,rgba(13,10,9,.45))] md:bg-[linear-gradient(90deg,rgba(13,10,9,.88),rgba(13,10,9,.35)_48%,transparent_70%),linear-gradient(to_top,rgba(13,10,9,.8),transparent_40%)]" />
      <Embers />
      <div data-leave className="wrap relative pb-10 md:pb-16">
        <p data-in className="text-[13px] font-semibold tracking-[0.14em] text-gold">THE HEAVENLY EXPERIENCE</p>
        <h1 aria-label="A Slice of Heaven." className="mt-3 max-w-[11ch] text-hero font-medium">
          {["A", "Slice", "of", "Heaven."].map((w) => <span key={w} aria-hidden="true" className="mr-[.24em] inline-block overflow-hidden pb-[.12em] align-bottom last:mr-0"><span data-word className={`inline-block ${w === "Heaven." ? "italic" : ""}`}>{w}</span></span>)}
        </h1>
        <p data-in className="mt-3 max-w-[40ch] text-base text-white/85">Good food. Great moments. Discover your favourite flavours at Heavenly Pizza.</p>
        <div className="mt-7 flex flex-col gap-3 xs:flex-row xs:flex-wrap" data-in>
          <Link href="/menu" className="btn-primary">Explore Our Menu</Link>
          <Link href="/studio" className="btn-ghost">Build Your Pizza</Link>
        </div>
        <div data-in className="mt-9 hidden items-center gap-8 text-[14.5px] text-white/80 md:flex">
          <span>{SITE.hours}</span>
          <a href={SITE.maps} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">{SITE.address}</a>
          <a href="#favourites" className="ml-auto grid h-12 w-12 place-items-center rounded-full border border-white/35" aria-label="Scroll to categories"><ArrowDown data-arrow size={19} /></a>
        </div>
      </div>
    </section>
  );
}
