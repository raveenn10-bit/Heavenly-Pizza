"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, MessageCircle, Pause, Plus, RotateCcw, Rotate3d, ZoomIn, ZoomOut } from "lucide-react";
import gsap from "gsap";
import { useCart } from "@/context/CartContext";
import { formatLKR } from "@/data/menu";
import { SERVICE_CHARGE_NOTICE } from "@/data/site";
import { CRUSTS, DEFAULT_STUDIO, SIZES, SPICES, StudioConfig, StudioOption, TOPPINGS, describeStudio } from "@/data/studio";
import { studioLine } from "@/lib/order";
import { SIZE_SCALE } from "@/lib/studioLayout";
import Pizza2D from "./studio/Pizza2D";
import type { PizzaControls } from "./studio/Pizza3D";
import Qty from "./Qty";

const Pizza3D = dynamic(() => import("./studio/Pizza3D"), { ssr: false });
const thumb = (id: string) => `/images/studio/thumbs/${id}.webp`;
const STEPS = ["Size & Crust", "Sauce & Heat", "Cheese & Toppings", "Review & Order"];

/** Counts to the new price instead of jumping */
function Price({ value, className, id }: { value: number; className?: string; id?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const o = { v: shown.current };
    const write = () => { shown.current = o.v; if (ref.current) ref.current.textContent = formatLKR(Math.round(o.v)); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { o.v = value; write(); return; }
    const t = gsap.to(o, { v: value, duration: 0.45, ease: "power2.out", onUpdate: write });
    return () => { t.kill(); };
  }, [value]);
  return <><span ref={ref} aria-hidden="true" className={`tabular-nums ${className ?? ""}`} data-testid={id}>{formatLKR(value)}</span><span className="sr-only" aria-live="polite">{formatLKR(value)}</span></>;
}

function Preview({ c, label }: { c: StudioConfig; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const controls = useRef<PizzaControls | null>(null);
  const [state, setState] = useState<"wait" | "load" | "ready" | "flat">("wait");
  const [spin, setSpin] = useState(true);
  const [top, setTop] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("render") === "2d") { setState("flat"); return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setSpin(false);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setState("load"); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  const ready = useCallback(() => setState("ready"), []);
  const fail = useCallback(() => setState("flat"), []);
  const touched = useCallback(() => setSpin(false), []);
  const btn = "h-10 w-10 place-items-center rounded-full border border-gold/30 bg-charcoal/80 text-gold transition hover:border-gold hover:text-white";
  const look = { toppings: c.toppings, size: c.size, crust: c.crust, spice: c.spice };
  return (
    <div ref={box} data-state={state} className="relative h-[clamp(240px,34svh,300px)] overflow-hidden bg-[radial-gradient(ellipse_62%_58%_at_50%_46%,#6B3B22_0%,#3A251A_48%,#211C18_100%)] sm:h-[420px] sm:rounded-feature lg:h-[min(62vh,600px)]">
      <div role="img" aria-label={label} className="absolute inset-0">
        {state !== "flat" && state !== "wait" && <div className="absolute inset-0"><Pizza3D {...look} controls={controls} onReady={ready} onFail={fail} onTouch={touched} /></div>}
        <div className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${state === "ready" ? "opacity-0" : ""}`}>{state !== "ready" && <Pizza2D {...look} />}</div>
      </div>
      {(state === "load") && <span className="absolute bottom-3 left-4 text-[13px] text-white/70">Loading 3D view</span>}
      {state === "ready" && (
        <div role="group" aria-label="Pizza view" className="card-in absolute right-2.5 top-2.5 flex flex-col gap-1.5 sm:right-4 sm:top-4">
          <button type="button" className={`${btn} grid text-[12px] font-bold`} aria-label={top ? "Angled view" : "View from above"} onClick={() => { controls.current?.view(top ? "side" : "top"); setTop(!top); }}>{top ? "3D" : "Top"}</button>
          <button type="button" className={`${btn} hidden sm:grid`} aria-label="Zoom in" onClick={() => controls.current?.zoom(0.25)}><ZoomIn size={17} /></button>
          <button type="button" className={`${btn} hidden sm:grid`} aria-label="Zoom out" onClick={() => controls.current?.zoom(-0.25)}><ZoomOut size={17} /></button>
          <button type="button" className={`${btn} grid`} aria-label={spin ? "Stop turning" : "Turn slowly"} aria-pressed={spin} onClick={() => { controls.current?.spin(!spin); setSpin(!spin); }}>{spin ? <Pause size={16} /> : <Rotate3d size={18} />}</button>
          <button type="button" className={`${btn} grid`} aria-label="Reset view" onClick={() => { controls.current?.reset(); setTop(false); }}><RotateCcw size={16} /></button>
        </div>
      )}
    </div>
  );
}

const card = "group relative cursor-pointer rounded-card border bg-charcoal-soft transition duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-orange";
const on = "border-gold bg-[#3A2F25] shadow-[inset_0_0_0_1px_#D6BA8C]";
const off = "border-white/15 hover:border-white/35";
const Tick = ({ show }: { show: boolean }) => (
  <span aria-hidden="true" className={`absolute right-2 top-2 z-10 grid h-6 w-6 place-items-center rounded-full transition duration-300 ${show ? "scale-100 bg-gold text-charcoal" : "bg-charcoal/80 text-white/80"}`}>{show ? <Check size={14} strokeWidth={3} /> : <Plus size={14} />}</span>
);
const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <fieldset className="mt-4 first:mt-0"><legend className="mb-2 font-serif text-[18px]">{title}</legend>{children}</fieldset>
);

export default function Studio({ level = "h2" }: { level?: "h1" | "h2" }) {
  const H = level;
  const { add, studioEdit, setStudioEdit, setCartOpen } = useCart();
  const [c, setC] = useState<StudioConfig>(DEFAULT_STUDIO);
  const [qty, setQty] = useState(1);
  const [step, setStep] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { if (studioEdit?.studio) { setC(studioEdit.studio); setQty(studioEdit.qty); setStep(0); } }, [studioEdit]);

  const d = describeStudio(c);
  const go = (n: number) => { setStep(n); panel.current?.scrollTo?.({ top: 0 }); };
  const toggle = (id: string) => setC({ ...c, toppings: c.toppings.includes(id) ? c.toppings.filter((t) => t !== id) : [...c.toppings, id] });
  const order = () => { add(studioLine(c, qty), "Your pizza", studioEdit?.key); setStudioEdit(null); setQty(1); };

  const row = (k: "crust" | "spice", o: StudioOption, img: string) => (
    <label key={o.id} className={`${card} ${c[k] === o.id ? on : off} flex items-center gap-3 p-2 pr-3.5`}>
      <input type="radio" name={k} className="sr-only" checked={c[k] === o.id} onChange={() => setC({ ...c, [k]: o.id })} />
      <Image src={thumb(img)} alt="" width={60} height={60} className="h-[54px] w-[54px] rounded-xl object-cover" />
      <span className="flex-1 text-[15px] font-semibold leading-tight">{o.name}<span className="mt-0.5 block text-[13px] font-normal text-white/65">{o.note}</span></span>
      <span className="text-[14px] font-semibold text-gold">{o.price ? `+${o.price}` : "Included"}</span>
    </label>
  );
  const topping = (o: StudioOption) => {
    const sel = c.toppings.includes(o.id);
    return (
      <label key={o.id} className={`${card} ${sel ? on : off} overflow-hidden`}>
        <input type="checkbox" className="sr-only" checked={sel} onChange={() => toggle(o.id)} />
        <Tick show={sel} />
        <Image src={thumb(o.id)} alt="" width={240} height={240} className="aspect-[5/4] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
        <span className="flex flex-col p-2.5 pt-2 text-[13.5px] font-semibold leading-tight"><span className="min-h-[2.4em]">{o.name}</span><span className="mt-1 text-gold">{o.price ? `+${o.price}` : "Free"}</span></span>
      </label>
    );
  };
  const grid = "grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <section id="studio" className="bg-charcoal pb-3 pt-4 text-white sm:py-14">
      <div className="wrap">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 pb-3 sm:pb-6">
          <H className="text-[26px] leading-tight sm:text-section">Create Your Masterpiece</H>
          <p className="text-[14.5px] text-gold sm:text-base">Your Pizza. Your Rules.</p>
        </div>
      </div>
      <div className="lg:wrap grid lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div className="sm:px-8 lg:sticky lg:top-[92px] lg:self-start lg:px-0">
          <Preview c={c} label={`Preview of your pizza: ${d.details.join(", ")}`} />
          <p className="mt-4 hidden text-[15px] text-white/75 lg:block"><span className="text-gold">On your pizza: </span>{d.details.join(", ")}</p>
        </div>

        <div className="flex flex-col px-4 sm:px-8 lg:px-0">
          <ol className="grid grid-cols-4 gap-1.5 py-3 lg:pt-0" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button type="button" onClick={() => go(i)} aria-current={step === i ? "step" : undefined} className="flex min-h-[48px] w-full flex-col justify-start border-t-2 border-white/20 pt-1.5 text-left text-[12.5px] font-semibold leading-tight text-white/65 transition aria-[current]:border-gold aria-[current]:text-white sm:text-[14px]">
                  <span className={i <= step ? "text-gold" : ""}>{i + 1}</span>{s}
                </button>
              </li>
            ))}
          </ol>

          <div ref={panel} key={step} className="card-in lg:min-h-[400px]">
            {step === 0 && (
              <>
                <Group title="Size">
                  <div className="grid grid-cols-3 gap-2">
                    {SIZES.map((o) => (
                      <label key={o.id} className={`${card} ${c.size === o.id ? on : off} flex flex-col items-center p-2.5 text-center`}>
                        <input type="radio" name="size" className="sr-only" checked={c.size === o.id} onChange={() => setC({ ...c, size: o.id })} />
                        <span className="grid h-[62px] place-items-center"><Image src={thumb("pizza")} alt="" width={62} height={62} style={{ width: 62 * SIZE_SCALE[o.id] ** 2, height: "auto" }} /></span>
                        <span className="mt-1 text-[14.5px] font-semibold leading-tight">{o.name}</span><span className="text-[13px] text-white/65">{o.note}</span><span className="mt-1 text-[14px] font-semibold text-gold">{formatLKR(o.price)}</span>
                      </label>
                    ))}
                  </div>
                </Group>
                <Group title="Crust"><div className="grid gap-2">{CRUSTS.map((o) => row("crust", o, `crust-${o.id}`))}</div></Group>
              </>
            )}
            {step === 1 && <Group title="Sauce and heat"><div className="grid gap-2">{SPICES.map((o) => row("spice", o, `heat-${o.id}`))}</div></Group>}
            {step === 2 && (
              <>
                <Group title="Cheese">
                  {TOPPINGS.filter((o) => o.id === "mozzarella").map((o) => {
                    const sel = c.toppings.includes(o.id);
                    return (
                      <label key={o.id} className={`${card} ${sel ? on : off} flex items-center gap-3 p-2 pr-12`}>
                        <input type="checkbox" className="sr-only" checked={sel} onChange={() => toggle(o.id)} />
                        <Image src={thumb(o.id)} alt="" width={60} height={60} className="h-[54px] w-[54px] rounded-xl object-cover" />
                        <span className="flex-1 text-[15px] font-semibold leading-tight">{o.name}</span><span className="text-[14px] font-semibold text-gold">+{o.price}</span>
                        <span className="absolute inset-y-0 right-0 w-10 [&>span]:top-1/2 [&>span]:-translate-y-1/2"><Tick show={sel} /></span>
                      </label>
                    );
                  })}
                </Group>
                <Group title="Toppings"><div className={grid}>{TOPPINGS.filter((o) => o.id !== "mozzarella").map(topping)}</div></Group>
              </>
            )}
            {step === 3 && (
              <div className="rounded-feature bg-ivory p-4 text-charcoal sm:p-6">
                <h3 className="text-[21px]">Your pizza</h3>
                <dl className="mt-2 divide-y divide-charcoal/10 text-[15px]">
                  {([["Size", d.size, 0], ["Crust", d.crust, 0], ["Sauce", d.spice, 1], ...(d.toppings.length ? d.toppings.map((t, i) => [i ? "" : "Toppings", t, 2] as const) : [["Toppings", { id: "none", name: "Cheese only", price: 0 }, 2] as const])] as [string, StudioOption, number][]).map(([k, o, s]) => (
                    <div key={o.id + k} className="grid grid-cols-[92px_1fr_auto] items-baseline gap-2 py-2">
                      <dt className="text-stone">{k && <button type="button" onClick={() => go(s)} className="text-left underline decoration-charcoal/25 underline-offset-4 hover:decoration-charcoal">{k}</button>}</dt>
                      <dd className="font-semibold">{o.name}</dd><dd className="tabular-nums">{o.price ? formatLKR(o.price) : "Included"}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 flex items-center justify-between gap-4"><Qty value={qty} onChange={setQty} label="your pizza" /><Price value={d.price * qty} id="studio-price" className="font-serif text-[24px] font-semibold" /></div>
                <button type="button" onClick={() => { order(); setCartOpen(true); }} className="btn mt-3 w-full bg-[#12683F] text-white hover:bg-[#0D5432]"><MessageCircle size={19} />Order on WhatsApp</button>
                <p className="mt-3 text-[13px] text-stone">{SERVICE_CHARGE_NOTICE}</p>
              </div>
            )}
          </div>

          <div className="sticky bottom-[calc(62px+env(safe-area-inset-bottom))] z-20 -mx-4 mt-4 flex items-center gap-2 border-t border-gold/25 bg-charcoal px-4 py-2.5 sm:-mx-8 sm:px-8 md:bottom-0 lg:static lg:mx-0 lg:px-0 lg:pt-4">
            <div className="mr-auto leading-tight"><span className="block text-[12.5px] text-white/65">{qty > 1 ? `${qty} pizzas` : d.size.name}</span><Price value={d.price * qty} id="bar-price" className="whitespace-nowrap text-[18px] font-bold text-gold" /></div>
            {step > 0 && <button type="button" onClick={() => go(step - 1)} aria-label="Previous step" className="hidden h-12 w-12 place-items-center rounded-full border border-white/30 sm:grid transition hover:border-white"><ArrowLeft size={18} /></button>}
            {step < 3 && <button type="button" onClick={() => go(step + 1)} aria-label={`Next step: ${STEPS[step + 1]}`} className="btn-light !px-4"><span className="hidden xs:inline">Next</span><ArrowRight size={17} /></button>}
            <button type="button" onClick={order} className="btn-primary whitespace-nowrap !px-4 sm:!px-6">{studioEdit ? "Update cart" : "Add to cart"}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
