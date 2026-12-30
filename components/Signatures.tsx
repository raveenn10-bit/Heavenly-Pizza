"use client";

import { useCart } from "@/context/CartContext";
import { formatLKR, getItem } from "@/data/menu";
import Food from "./Food";
import Tilt from "./Tilt";

const PICKS = ["heavenly-mix-pizza", "seafood-pizza", "tandoori-chicken-pizza", "bbq-pizza", "margherita-pizza"];

export default function Signatures() {
  const { setDetail } = useCart();
  return (
    <section className="overflow-x-clip bg-charcoal py-16 text-white sm:py-24" aria-labelledby="signatures">
      <div className="wrap">
        <h2 id="signatures" className="max-w-[14ch] text-section" data-words>Discover Our Signature Flavours</h2>
        <div className="mx-auto mt-8 max-w-[1000px] space-y-10 sm:mt-10 lg:space-y-14">
          {PICKS.map((slug, i) => {
            const item = getItem(slug);
            const flip = i % 2 === 1;
            return (
              <article key={slug} className={`grid items-center gap-5 md:gap-10 lg:gap-16 ${flip ? "md:grid-cols-[1fr_minmax(0,420px)]" : "md:grid-cols-[minmax(0,420px)_1fr]"}`}>
                <div data-side={flip ? "right" : "left"} className={flip ? "md:order-2" : ""}>
                  <Tilt>
                    <div className="relative aspect-[6/5] overflow-hidden rounded-feature bg-charcoal-soft">
                      <div data-drift className="absolute -inset-y-[7%] inset-x-0"><Food item={item} sizes="(min-width:768px) 420px, 100vw" /></div>
                    </div>
                  </Tilt>
                </div>
                <div data-side={flip ? "left" : "right"}>
                  <h3 className="text-[26px] leading-tight sm:text-[30px]">{item.name}</h3>
                  <p className="mt-3 max-w-[46ch] text-white/75">{item.ingredients!.join(", ")}</p>
                  <dl className="mt-4 flex gap-8">
                    {item.options!.map((o) => <div key={o.label}><dt className="text-[14px] text-white/65">{o.label}</dt><dd className="font-serif text-[20px] text-gold">{formatLKR(o.price)}</dd></div>)}
                  </dl>
                  <button type="button" onClick={() => setDetail({ slug })} className="btn-light mt-5">Customize &amp; Order</button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
