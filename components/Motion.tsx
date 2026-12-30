"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll motion for the whole site, driven by data attributes:
 * data-words (heading, word by word), data-side (slides in from left or right), data-count (counts up), data-rise (fade up), data-stagger (children in turn), data-mask (image uncovers), data-drift (slow parallax).
 */
export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const all = (s: string) => gsap.utils.toArray<HTMLElement>(s);
      const below = (el: Element) => el.getBoundingClientRect().top > innerHeight * 0.9;
      const st = (trigger: Element) => ({ trigger, start: "clamp(top 86%)", once: true });
      all("[data-words]").filter(below).forEach((el) => {
        const text = el.textContent ?? "";
        el.innerHTML = "";
        text.split(" ").forEach((word, i) => {
          if (i) el.append(" ");
          const outer = document.createElement("span"), inner = document.createElement("span");
          outer.className = "w";
          inner.textContent = word;
          outer.append(inner);
          el.append(outer);
        });
        gsap.from(el.querySelectorAll(".w > span"), { yPercent: 110, rotate: 4, duration: 1, stagger: 0.08, ease: "power4.out", scrollTrigger: st(el) });
      });
      all("[data-side]").filter(below).forEach((el) => {
        const from = innerWidth < 768 ? { y: 50 } : { x: el.dataset.side === "left" ? -110 : 110 };
        gsap.from(el, { ...from, autoAlpha: 0, duration: 1.15, ease: "power3.out", clearProps: "transform", scrollTrigger: st(el) });
      });
      all("[data-count]").filter(below).forEach((el) => {
        const end = parseFloat(el.textContent ?? "0"), o = { v: 0 };
        gsap.to(o, { v: end, duration: 1.5, ease: "power2.out", scrollTrigger: st(el), onUpdate: () => { el.textContent = o.v.toFixed(1); } });
      });
      all("[data-rise]").filter(below).forEach((el) => gsap.from(el, { y: 48, autoAlpha: 0, duration: 1.05, ease: "power3.out", scrollTrigger: st(el) }));
      all("[data-stagger]").filter(below).forEach((el) =>
        gsap.from(el.children, { y: 64, scale: 0.94, autoAlpha: 0, duration: 0.95, stagger: 0.09, ease: "power3.out", clearProps: "transform", scrollTrigger: st(el) }));
      all("[data-mask]").filter(below).forEach((el) =>
        gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0% round 22px)" }, { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.25, ease: "power4.inOut", scrollTrigger: st(el.parentElement!) }));
      all("[data-drift]").forEach((el) =>
        gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: el.parentElement!, start: "top bottom", end: "bottom top", scrub: true } }));
    });
    // Anything that changes the page height (filters, a booking pass) moves the trigger points
    let wait: ReturnType<typeof setTimeout>;
    const size = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => ScrollTrigger.refresh(), 150); });
    size.observe(document.body);
    return () => { clearTimeout(wait); size.disconnect(); mm.revert(); };
  }, [path]);
  return null;
}
