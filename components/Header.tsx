"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, Menu as MenuIcon, Pizza, ShoppingBag, UtensilsCrossed, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { SITE } from "@/data/site";
import Dialog from "./Dialog";

const NAV = [
  ["Home", "/"], ["Our Menu", "/menu"], ["Slice Studio", "/studio"], ["About", "/ambience"],
  ["Gallery", "/gallery"], ["Reservations", "/reservations"], ["Contact", "/#contact"],
] as const;

export default function Header() {
  const path = usePathname();
  const { count, setCartOpen } = useCart();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setSolid(scrollY > 40);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => setOpen(false), [path]);
  const clear = path === "/" && !solid;
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <>
      <a href="#main" className="sr-only z-[60] rounded-full bg-burgundy px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${clear ? "text-white" : "border-b border-charcoal/10 bg-ivory text-charcoal"}`}>
        <span aria-hidden="true" className={`scroll-line absolute inset-x-0 bottom-0 h-[2px] origin-left bg-burgundy ${clear ? "opacity-0" : ""}`} />
        <div className="wrap flex h-[68px] items-center justify-between gap-6 lg:h-[76px]">
          <Link href="/" aria-label="Heavenly Pizza, home" className="relative block h-[56px] w-[86px] transition-transform duration-500 ease-out hover:scale-105 lg:h-[62px] lg:w-[95px] shrink-0">
            <Image src="/images/brand/heavenly-pizza-logo-white.png" alt="" fill sizes="95px" priority className={`object-contain object-left transition-opacity duration-500 ${clear ? "" : "opacity-0"}`} />
            <Image src="/images/brand/heavenly-pizza-logo-badge.png" alt="" fill sizes="95px" className={`rounded-xl object-contain object-left transition-opacity duration-500 ${clear ? "opacity-0" : ""}`} />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-7 text-[14.5px] font-medium xl:flex">
            {NAV.map(([label, href]) => (
              <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
                className="relative py-2 after:absolute after:inset-x-0 after:bottom-0.5 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current]:after:scale-x-100">
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`} className="relative grid h-12 w-12 place-items-center rounded-full transition hover:bg-gold/25">
              <ShoppingBag size={21} strokeWidth={1.7} />
              {count > 0 && <span key={count} className="card-in absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-orange px-1 text-[11px] font-bold text-charcoal">{count}</span>}
            </button>
            <Link href="/menu" className="btn-primary hidden !min-h-[44px] sm:inline-flex">Order Now</Link>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open navigation" className="grid h-12 w-12 place-items-center xl:hidden"><MenuIcon size={24} strokeWidth={1.7} /></button>
          </div>
        </div>
      </header>

      <Dialog open={open} onClose={() => setOpen(false)} label="Navigation" className="drawer bg-ivory text-charcoal">
        <div className="flex min-h-full flex-col p-6">
          <button type="button" onClick={() => setOpen(false)} aria-label="Close navigation" className="ml-auto grid h-12 w-12 place-items-center rounded-full bg-ivory-deep"><X size={20} /></button>
          <nav aria-label="Mobile" className="mt-4 flex flex-col">
            {NAV.map(([label, href]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active(href) ? "page" : undefined} className="border-b border-charcoal/10 py-3.5 font-serif text-[26px] aria-[current]:text-burgundy">{label}</Link>
            ))}
          </nav>
          <p className="mt-8 text-stone">{SITE.address}<br />{SITE.hours}</p>
          <a href={SITE.tel} className="mt-2 w-fit py-2 font-semibold text-burgundy">{SITE.phone}</a>
        </div>
      </Dialog>

      <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-30 border-t border-charcoal/10 bg-ivory pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="grid grid-cols-4">
          {([["Home", "/", Home], ["Menu", "/menu", UtensilsCrossed], ["Slice Studio", "/studio", Pizza]] as const).map(([label, href, Icon]) => (
            <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} className="flex h-[62px] flex-col items-center justify-center gap-1 text-[11.5px] font-semibold text-stone aria-[current]:text-burgundy"><Icon size={21} strokeWidth={1.8} />{label}</Link>
          ))}
          <button type="button" onClick={() => setCartOpen(true)} className="relative flex h-[62px] flex-col items-center justify-center gap-1 text-[11.5px] font-semibold text-stone">
            <ShoppingBag size={21} strokeWidth={1.8} />Cart
            {count > 0 && <span className="absolute left-1/2 top-1.5 ml-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-orange px-1 text-[10.5px] font-bold text-charcoal">{count}</span>}
          </button>
        </div>
      </nav>
    </>
  );
}
