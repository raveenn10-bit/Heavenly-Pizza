"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll motion for the whole site, driven by data attributes:
 * data-rise (fade up), data-stagger (children in turn), data-mask (image uncovers), data-drift (slow parallax).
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
      all("[data-rise]").filter(below).forEach((el) => gsap.from(el, { y: 34, autoAlpha: 0, duration: 0.95, ease: "power3.out", scrollTrigger: st(el) }));
      all("[data-stagger]").filter(below).forEach((el) =>
        gsap.from(el.children, { y: 40, autoAlpha: 0, duration: 0.85, stagger: 0.07, ease: "power3.out", clearProps: "transform", scrollTrigger: st(el) }));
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
