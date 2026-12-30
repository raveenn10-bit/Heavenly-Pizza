"use client";

import { useCart } from "@/context/CartContext";
import { formatLKR, getItem } from "@/data/menu";
import Food from "./Food";
import Tilt from "./Tilt";

const PICKS = ["heavenly-mix-pizza", "seafood-pizza", "tandoori-chicken-pizza", "bbq-pizza", "margherita-pizza"];

export default function Signatures() {
  const { setDetail } = useCart();
  return (
    <section className="bg-charcoal py-16 text-white sm:py-24" aria-labelledby="signatures">
      <div className="wrap">
        <h2 id="signatures" className="max-w-[14ch] text-section" data-rise>Discover Our Signature Flavours</h2>
        <div className="mt-10 space-y-14 sm:mt-14 lg:space-y-24">
          {PICKS.map((slug, i) => {
            const item = getItem(slug);
            const flip = i % 2 === 1;
            return (
              <article key={slug} className={`grid items-center gap-6 md:gap-12 lg:gap-20 ${flip ? "md:grid-cols-[1fr_1.35fr]" : "md:grid-cols-[1.35fr_1fr]"}`}>
                <div className={flip ? "md:order-2" : ""}>
                  <Tilt>
                    <div data-mask className="relative aspect-[4/3] overflow-hidden rounded-feature bg-charcoal-soft">
                      <div data-drift className="absolute -inset-y-[7%] inset-x-0"><Food item={item} sizes="(min-width:768px) 56vw, 100vw" /></div>
                    </div>
                  </Tilt>
                </div>
                <div data-rise>
                  <h3 className="text-[28px] leading-tight sm:text-[36px]">{item.name}</h3>
                  <p className="mt-3 max-w-[46ch] text-white/75">{item.ingredients!.join(", ")}</p>
                  <dl className="mt-6 flex gap-10">
                    {item.options!.map((o) => <div key={o.label}><dt className="text-[14px] text-white/65">{o.label}</dt><dd className="font-serif text-[22px] text-gold">{formatLKR(o.price)}</dd></div>)}
                  </dl>
                  <button type="button" onClick={() => setDetail({ slug })} className="btn-light mt-7">Customize &amp; Order</button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
