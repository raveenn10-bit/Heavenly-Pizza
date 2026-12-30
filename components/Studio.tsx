"use client";

import dynamic from "next/dynamic";
import { ReactNode, useEffect, useRef, useState } from "react";
import { Rotate3d } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatLKR } from "@/data/menu";
import { SERVICE_CHARGE_NOTICE } from "@/data/site";
import { CRUSTS, DEFAULT_STUDIO, SIZES, SPICES, StudioConfig, StudioOption, TOPPINGS, describeStudio } from "@/data/studio";
import { studioLine } from "@/lib/order";
import Qty from "./Qty";

const Pizza3D = dynamic(() => import("./Pizza3D"), { ssr: false });

const box = "flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/20 px-4 py-2.5 transition hover:border-white/50 has-[:checked]:border-gold has-[:checked]:bg-gold/15 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange";
const extra = (p: number) => (p ? `+${p}` : "Included");

function Step({ title, three, children }: { title: string; three?: boolean; children: ReactNode }) {
  return <fieldset className="border-t border-white/15 py-6 first:border-0 first:pt-0"><legend className="float-left mb-3 w-full font-serif text-[21px]">{title}</legend><div className={`clear-both grid gap-2 ${three ? "sm:grid-cols-3 sm:[&>label]:flex-col sm:[&>label]:items-start" : "sm:grid-cols-2"}`}>{children}</div></fieldset>;
}

export default function Studio({ level = "h2" }: { level?: "h1" | "h2" }) {
  const H = level;
  const { add, studioEdit, setStudioEdit } = useCart();
  const [c, setC] = useState<StudioConfig>(DEFAULT_STUDIO);
  const [qty, setQty] = useState(1);
  const [near, setNear] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => { if (studioEdit?.studio) { setC(studioEdit.studio); setQty(studioEdit.qty); } }, [studioEdit]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "500px" });
    io.observe(stage.current!);
    return () => io.disconnect();
  }, []);
  const d = describeStudio(c);
  const radio = (k: "size" | "crust" | "spice", o: StudioOption, price: string) => (
    <label key={o.id} className={box}>
      <input type="radio" name={k} className="sr-only" checked={c[k] === o.id} onChange={() => setC({ ...c, [k]: o.id })} />
      <span className="leading-snug">{o.name}<span className="block text-[13.5px] text-white/65">{o.note}</span></span><span className="shrink-0 font-semibold tabular-nums text-gold">{price}</span>
    </label>
  );
  const toggle = (id: string) => setC({ ...c, toppings: c.toppings.includes(id) ? c.toppings.filter((t) => t !== id) : [...c.toppings, id] });

  return (
    <section id="studio" className="bg-charcoal py-14 text-white sm:py-20">
      <div className="wrap grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-[92px] lg:self-start">
          <H className="text-section">Build it your way</H>
          <p className="mt-2 max-w-[48ch] text-white/75">Choose a size, crust, heat and toppings. The pizza changes as you go.</p>
          <div ref={stage} className="relative mt-4 aspect-[5/4] w-full rounded-feature bg-[radial-gradient(circle_at_50%_55%,#4A3428,#2A211C_62%)] sm:aspect-[4/3]" role="img" aria-label={`3D preview: ${d.details.join(", ")}`}>
            {near && <Pizza3D toppings={c.toppings} spice={c.spice} size={c.size} crust={c.crust} />}
            <span className="pointer-events-none absolute bottom-3 left-4 flex items-center gap-2 text-[13px] text-white/70"><Rotate3d size={16} />Drag to turn. 3D illustration.</span>
          </div>
        </div>
        <div>
          <Step title="Size" three>{SIZES.map((o) => radio("size", o, formatLKR(o.price)))}</Step>
          <Step title="Crust" three>{CRUSTS.map((o) => radio("crust", o, extra(o.price)))}</Step>
          <Step title="Heat" three>{SPICES.map((o) => radio("spice", o, extra(o.price)))}</Step>
          <Step title="Toppings">
            {TOPPINGS.map((o) => (
              <label key={o.id} className={box}>
                <input type="checkbox" className="sr-only" checked={c.toppings.includes(o.id)} onChange={() => toggle(o.id)} />
                <span>{o.name}</span><span className="shrink-0 font-semibold tabular-nums text-gold">{o.price ? `+${o.price}` : "Free"}</span>
              </label>
            ))}
          </Step>
          <div className="rounded-feature bg-ivory p-5 text-charcoal sm:p-6">
            <h3 className="text-[21px]">Your pizza</h3>
            <p className="mt-1 text-stone">{d.details.join(", ")}</p>
            <div className="mt-4 flex items-center justify-between gap-4"><Qty value={qty} onChange={setQty} label="your pizza" /><span className="text-right font-serif text-[26px] font-semibold" aria-live="polite" data-testid="studio-price">{formatLKR(d.price * qty)}</span></div>
            <button type="button" className="btn-primary mt-4 w-full" onClick={() => { add(studioLine(c, qty), "Your pizza", studioEdit?.key); setStudioEdit(null); setQty(1); }}>{studioEdit ? "Update cart" : "Add to cart"}</button>
            <p className="mt-3 text-[13px] text-stone">{SERVICE_CHARGE_NOTICE}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
