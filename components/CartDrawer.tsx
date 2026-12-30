"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MessageCircle, Pizza, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatLKR } from "@/data/menu";
import { ORDER_MODES, SERVICE_CHARGE_NOTICE, SITE } from "@/data/site";
import { CartLine, orderMessage, resolveLine, whatsappLink } from "@/lib/order";
import Dialog from "./Dialog";
import Qty from "./Qty";

export default function CartDrawer() {
  const { lines, sums, mode, setMode, setQty, clear, cartOpen, setCartOpen, setDetail, setStudioEdit } = useCart();
  const router = useRouter();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const close = () => setCartOpen(false);
  const edit = (line: CartLine) => {
    close();
    if (line.slug) setDetail({ slug: line.slug, line });
    else { setStudioEdit(line); router.push("/studio"); }
  };
  const input = "min-h-[48px] w-full rounded-xl border border-charcoal/20 bg-white px-4 text-base placeholder:text-stone";
  const needsAddress = mode === "Delivery" && !note.trim();

  return (
    <Dialog open={cartOpen} onClose={close} label="Your cart" className="drawer bg-ivory text-charcoal">
      <div className="flex min-h-full flex-col p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <h2 className="text-[26px]">Your cart</h2>
          <button type="button" onClick={close} aria-label="Close cart" className="grid h-11 w-11 place-items-center rounded-full bg-ivory-deep"><X size={20} /></button>
        </div>
        {lines.length === 0 ? (
          <div className="my-auto py-16 text-center">
            <p className="font-serif text-xl">Nothing here yet</p>
            <p className="mt-1 text-stone">Pick something you love and it will show up here.</p>
            <Link href="/menu" onClick={close} className="btn-primary mt-6">Browse the menu</Link>
          </div>
        ) : (
          <>
            <ul className="mt-4 divide-y divide-charcoal/10" data-testid="cart-lines">
              {lines.map((line) => {
                const r = resolveLine(line);
                return (
                  <li key={line.key} className="card-in flex gap-4 py-4">
                    <div className="relative grid h-[76px] w-[76px] shrink-0 place-items-center overflow-hidden rounded-xl bg-ivory-deep text-[#B9A078]">
                      {r.photo ? <Image src={r.photo} alt="" fill sizes="76px" className="object-cover" /> : <Pizza size={28} strokeWidth={1.3} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3 font-semibold"><span>{r.name}</span><span className="whitespace-nowrap tabular-nums">{formatLKR(r.unit * line.qty)}</span></div>
                      <p className="text-[13.5px] text-stone">{[...r.details, ...r.extras.map((e) => `+ ${e.label}`)].join(", ")}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-1">
                        <Qty value={line.qty} onChange={(q) => setQty(line.key, q)} label={r.name} />
                        <button type="button" onClick={() => edit(line)} className="min-h-[44px] px-2.5 text-[14px] font-semibold text-burgundy">Edit</button>
                        <button type="button" onClick={() => setQty(line.key, 0)} aria-label={`Remove ${r.name}`} className="min-h-[44px] px-2.5 text-[14px] font-semibold text-stone">Remove</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-auto space-y-4 border-t border-charcoal/10 pt-5">
              <fieldset>
                <legend className="sr-only">How would you like your order?</legend>
                <div className="grid grid-cols-3 rounded-full bg-ivory-deep p-1">
                  {ORDER_MODES.map((m) => (
                    <label key={m} className="grid min-h-[44px] cursor-pointer place-items-center rounded-full text-[14px] font-semibold text-stone transition has-[:checked]:bg-white has-[:checked]:text-charcoal has-[:checked]:shadow-lift has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange">
                      <input type="radio" name="mode" className="sr-only" checked={mode === m} onChange={() => setMode(m)} />{m}
                    </label>
                  ))}
                </div>
              </fieldset>
              <input aria-label="Your name" autoComplete="name" maxLength={80} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
              <input aria-label={mode === "Delivery" ? "Delivery address" : "Note for the kitchen"} maxLength={300} placeholder={mode === "Delivery" ? "Delivery address" : "Note for the kitchen (optional)"} value={note} onChange={(e) => setNote(e.target.value)} className={input} />
              <dl className="space-y-1 tabular-nums">
                <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{formatLKR(sums.subtotal)}</dd></div>
                {sums.service > 0 && <div className="flex justify-between"><dt className="text-stone">Service charge (10%)</dt><dd>{formatLKR(sums.service)}</dd></div>}
                <div className="flex justify-between pt-1 text-xl font-bold"><dt>Total</dt><dd data-testid="cart-total">{formatLKR(sums.total)}</dd></div>
              </dl>
              {needsAddress ? (
                <button type="button" disabled className="btn-primary w-full">Add your address to continue</button>
              ) : (
                <a href={whatsappLink(orderMessage(lines, mode, name, note))} target="_blank" rel="noopener noreferrer" data-testid="order" className="btn-primary w-full"><MessageCircle size={19} />Send order on WhatsApp</a>
              )}
              <p className="text-[13px] text-stone">{SERVICE_CHARGE_NOTICE} WhatsApp opens with your order written out. The restaurant confirms it on {SITE.phone}{mode === "Delivery" ? ", along with the delivery fee" : ""}.</p>
              <div className="flex justify-between text-[14px] font-semibold">
                <button type="button" onClick={close} className="min-h-[44px] text-burgundy">Continue shopping</button>
                <button type="button" onClick={clear} className="min-h-[44px] text-stone">Empty cart</button>
              </div>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
