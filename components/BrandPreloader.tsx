"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { OPEN } from "@/lib/intro";

/** Raise when the films in public/brand-intro are rendered again, so nobody keeps an old copy */
const VERSION = 2;

/** Runs while the page is still arriving, before React: picks the right film and starts it. */
const BOOT = `(function(){var o=document.getElementById("brand-intro"),v=o.querySelector("video"),c=navigator.connection;
o.querySelector("button").addEventListener("click",function(){o.dataset.skip=""});
if(matchMedia("(prefers-reduced-motion: reduce)").matches||(c&&(c.saveData||/2g/.test(c.effectiveType)))){o.dataset.still="";return}
v.addEventListener("playing",function(){o.dataset.playing=""});
v.addEventListener("ended",function(){setTimeout(function(){if(!document.documentElement.hasAttribute("data-open"))o.style.display="none"},1500)});
var webm=!/^Apple/.test(navigator.vendor)&&v.canPlayType('video/webm; codecs="vp9"');
v.muted=true;v.src="/brand-intro/heavenly-brand-intro-"+(innerWidth/innerHeight<1.25?"mobile":"desktop")+(webm?".webm":".mp4")+"?v=${VERSION}";
var p=v.play();if(p)p.catch(function(){o.dataset.still=""})})()`;

const START_BY = 2600;  // ms after navigation: no moving picture by then, show the logo instead
const STILL = 700;      // how long that logo stays
const LONGEST = 12000;  // whatever happens, the site is open by now
const SCROLL_KEYS = [" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"];

/**
 * The brand film over the page on every full load. It lives in the root layout, so moving between pages never replays it.
 * The page underneath loads and hydrates as usual. If the film is slow, blocked or missing, the logo shows briefly and the site opens.
 */
export default function BrandPreloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const o = root.current!, v = o.querySelector("video")!, face = o.querySelector<HTMLElement>(".bi-face")!, under = o.querySelector<HTMLElement>(".bi-under")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const page = [...document.body.children].filter((n): n is HTMLElement => n instanceof HTMLElement && n !== o && !/SCRIPT|STYLE|NOSCRIPT/.test(n.tagName));
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (f: () => void, ms: number) => timers.push(setTimeout(f, Math.max(0, ms)));
    let tl: gsap.core.Timeline | undefined, over = false, still = false;

    const halt = (e: Event) => e.preventDefault();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") open();
      else if (SCROLL_KEYS.includes(e.key) && !(e.target instanceof HTMLButtonElement)) e.preventDefault();
    };
    const release = () => {
      page.forEach((n) => (n.inert = false));
      timers.forEach(clearTimeout);
      removeEventListener("keydown", key);
      o.removeEventListener("wheel", halt);
      o.removeEventListener("touchmove", halt);
      v.removeEventListener("ended", open);
      v.removeEventListener("error", hold);
    };

    /** Hand the page over at once, then lift the curtain like a sheet with a slow middle */
    function open() {
      if (over) return;
      over = true;
      release();
      o.style.pointerEvents = "none";
      document.documentElement.setAttribute("data-open", "");
      if (v.ended) face.style.background = "#FF3006"; // same red as the last frame, which slides up a little
      const w = o.clientWidth, h = o.clientHeight;
      tl = gsap.timeline({ onComplete: () => setGone(true) });
      if (calm) { tl.to(o, { opacity: 0, duration: 0.3 }); dispatchEvent(new Event(OPEN)); return; }
      const sheet = (el: HTMLElement, at: number) => {
        const s = { y: h, c: 0 };
        const cut = () => { el.style.clipPath = `path("M0 0H${w}V${s.y.toFixed(1)}Q${w / 2} ${(s.y + s.c).toFixed(1)} 0 ${s.y.toFixed(1)}Z")`; };
        tl!.to(s, { y: -h * 0.02, duration: 0.95, ease: "power3.inOut", onUpdate: cut }, at)
          .to(s, { c: h * 0.42, duration: 0.45, ease: "sine.out" }, at)
          .to(s, { c: 0, duration: 0.5, ease: "sine.in" }, at + 0.45);
      };
      sheet(face, 0);
      sheet(under, 0.1);
      tl.to(face.children, { y: -h * 0.16, duration: 0.95, ease: "power3.inOut" }, 0)
        .from("header .wrap > *", { y: -26, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", clearProps: "all" }, 0.5)
        .call(() => { dispatchEvent(new Event(OPEN)); }, undefined, 0.4);
    }
    /** The film cannot play: the official logo for a moment, then the site */
    function hold() {
      if (over || still) return;
      still = true;
      o.dataset.still = "";
      later(open, STILL);
    }

    page.forEach((n) => (n.inert = true));
    addEventListener("keydown", key);
    o.addEventListener("wheel", halt, { passive: false });
    o.addEventListener("touchmove", halt, { passive: false });
    v.addEventListener("ended", open);
    v.addEventListener("error", hold);
    later(open, LONGEST - performance.now());
    later(() => { if (!v.currentTime) hold(); }, START_BY - performance.now());
    if ("skip" in o.dataset || v.ended) open();
    else if ("still" in o.dataset || v.error) hold();
    const skip = o.querySelector("button")!;
    skip.addEventListener("click", open);

    return () => {
      release();
      skip.removeEventListener("click", open);
      if (over) { tl?.progress(1); dispatchEvent(new Event(OPEN)); }
    };
  }, []);

  if (gone) return null;
  return (
    <div id="brand-intro" ref={root} role="region" aria-label="Heavenly Pizza intro" suppressHydrationWarning>
      <div className="bi-under" />
      <div className="bi-face">
        <video playsInline muted preload="auto" disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden="true" suppressHydrationWarning />
        <Image src="/images/brand/heavenly-pizza-logo-white.png" alt="" width={340} height={213} loading="eager" />
      </div>
      <button type="button">Skip intro</button>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <noscript><style>{"#brand-intro{display:none}"}</style></noscript>
    </div>
  );
}
