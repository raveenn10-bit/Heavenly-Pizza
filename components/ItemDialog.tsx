"use client";

import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { MenuItem, formatLKR, getItem } from "@/data/menu";
import { SERVICE_CHARGE_NOTICE } from "@/data/site";
import { CartLine, menuLine, resolveLine, serviceCharge } from "@/lib/order";
import Dialog from "./Dialog";
import Food from "./Food";
import Qty from "./Qty";

const choice = "flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-charcoal/20 px-4 py-2 transition hover:border-charcoal/50 has-[:checked]:border-burgundy has-[:checked]:bg-burgundy/[.06] has-[:checked]:shadow-[inset_0_0_0_1px_#842B20] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange";

function Body({ item, line }: { item: MenuItem; line?: CartLine }) {
  const { add, mode, setDetail, setCartOpen } = useCart();
  const [option, setOption] = useState(item.options?.find((o) => o.label === line?.option) ?? item.options?.[0]);
  const [addons, setAddons] = useState(item.addons?.filter((a) => line?.addons?.includes(a.label)) ?? []);
  const [qty, setQty] = useState(line?.qty ?? 1);
  const next = menuLine(item.slug, option, addons, qty);
  const subtotal = resolveLine(next).unit * qty;
  const service = serviceCharge(subtotal, mode);
  const row = "flex justify-between";
  return (
    <div className="grid md:grid-cols-[1.05fr_1fr]">
      <div className="relative aspect-[6/5] bg-charcoal md:aspect-auto md:min-h-[520px]"><Food item={item} option={option} sizes="(min-width:768px) 480px, 100vw" className="card-in" /></div>
      <div className="flex flex-col p-5 sm:p-8">
        <h2 className="pr-12 text-[26px] leading-tight">{item.name}</h2>
        {item.ingredients ? <p className="mt-2 text-stone">{item.ingredients.join(", ")}</p> : <p className="mt-2 text-stone">{item.description}</p>}
        {item.options && (
          <fieldset className="mt-5">
            <legend className="mb-2 font-semibold">{item.category === "fried-rice" ? (item.options[0].label.includes("persons") ? "Choose a portion" : "Choose your rice and size") : "Choose a size"}</legend>
            <div className="grid gap-2 xs:grid-cols-2">
              {item.options.map((o) => (
                <label key={o.label} className={choice}>
                  <input type="radio" name="option" className="sr-only" checked={o.label === option?.label} onChange={() => setOption(o)} />
                  <span>{o.label}</span><span className="font-semibold tabular-nums">{o.price.toLocaleString("en-US")}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {item.addons && (
          <fieldset className="mt-5">
            <legend className="mb-2 font-semibold">Add extras</legend>
            <div className="grid gap-2 xs:grid-cols-2">
              {item.addons.map((a) => (
                <label key={a.label} className={choice}>
                  <input type="checkbox" className="sr-only" checked={addons.includes(a)} onChange={() => setAddons((p) => (p.includes(a) ? p.filter((x) => x !== a) : [...p, a]))} />
                  <span>{a.label}</span><span className="font-semibold tabular-nums">+{a.price}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <dl className="mt-6 space-y-1 border-t border-charcoal/10 pt-4 tabular-nums">
          <div className={row}><dt className="text-stone">Subtotal</dt><dd>{formatLKR(subtotal)}</dd></div>
          {service > 0 && <div className={row}><dt className="text-stone">Service charge (10%)</dt><dd>{formatLKR(service)}</dd></div>}
          <div className={`${row} pt-1 text-lg font-bold`}><dt>Total</dt><dd data-testid="item-total">{formatLKR(subtotal + service)}</dd></div>
        </dl>
        <div className="sticky bottom-0 -mx-5 mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:-mx-8 sm:px-8 md:static md:pb-0">
          <Qty value={qty} onChange={setQty} label={item.name} />
          <button type="button" className="btn-primary flex-1 !px-4" onClick={() => { add(next, item.name, line?.key); setDetail(null); }}>{line ? "Update cart" : "Add to cart"}</button>
          {!line && (
          <button type="button" className="btn w-full bg-[#12683F] text-white hover:bg-[#0D5432]" onClick={() => { add(next, item.name); setDetail(null); setCartOpen(true); }}>
            <MessageCircle size={19} />Order on WhatsApp
          </button>
        )}
        </div>
        <p className="mt-3 text-[13px] text-stone">{SERVICE_CHARGE_NOTICE}</p>
      </div>
    </div>
  );
}

export default function ItemDialog() {
  const { detail, setDetail } = useCart();
  const [shown, setShown] = useState(detail); // keeps the content while the dialog slides away
  useEffect(() => { if (detail) setShown(detail); }, [detail]);
  const item = shown && getItem(shown.slug);
  return (
    <Dialog open={!!detail} onClose={() => setDetail(null)} label={item ? item.name : "Menu item"} className="sheet overflow-y-auto overscroll-contain rounded-t-feature bg-white text-charcoal md:rounded-feature">
      <div className="sticky top-0 z-10 h-0"><button type="button" onClick={() => setDetail(null)} aria-label="Close" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white shadow-lift"><X size={20} /></button></div>
      {item && <Body key={shown.slug + (shown.line?.key ?? "")} item={item} line={shown.line} />}
    </Dialog>
  );
}
