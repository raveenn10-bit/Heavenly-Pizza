import { ArrowUpRight, Star } from "lucide-react";
import { SITE } from "@/data/site";

export default function Contact() {
  const card = "group flex min-h-[132px] flex-col justify-between rounded-feature border border-charcoal/10 bg-white p-5 transition-[border-color,box-shadow] duration-300 hover:border-charcoal/30 hover:shadow-lift sm:p-6";
  const items = [
    ["Directions", SITE.address, SITE.maps], ["WhatsApp or call", SITE.phone, SITE.whatsapp],
    ["Email", SITE.email, `mailto:${SITE.email}`], ["Delivery", "Order on Uber Eats", SITE.uberEats],
  ];
  return (
    <section id="contact" className="wrap py-16 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
        <div>
          <h2 className="text-section" data-words>Come and see us</h2>
          <p className="mt-3 text-stone" data-rise>{SITE.hours}</p>
          <a href={SITE.maps} target="_blank" rel="noopener noreferrer" data-rise className="mt-7 flex w-fit items-center gap-4">
            <span data-count className="font-serif text-[52px] leading-none">{SITE.google.rating}</span>
            <span><span className="flex gap-0.5 text-orange" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={17} fill={i < 4 ? "currentColor" : "url(#half)"} />)}<svg width="0" height="0"><linearGradient id="half"><stop offset="50%" stopColor="currentColor" /><stop offset="50%" stopColor="transparent" /></linearGradient></svg></span>
              <span className="text-[14px] text-stone underline-offset-4 hover:underline">from {SITE.google.reviews} Google reviews, {SITE.google.checked}</span></span>
          </a>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4" data-stagger>
          {items.map(([k, v, href]) => (
            <a key={k} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={card}>
              <span className="flex justify-between text-stone">{k}<ArrowUpRight size={19} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
              <span className="break-words font-serif text-[20px] font-semibold leading-snug">{v}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
