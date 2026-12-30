import Image from "next/image";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { CATEGORIES } from "@/data/menu";
import { SERVICE_CHARGE_NOTICE, SITE } from "@/data/site";

export default function Footer() {
  const a = "inline-block py-1.5 text-white/75 transition hover:text-white";
  const h = "mb-2 font-serif text-[19px] text-gold";
  return (
    <footer className="bg-charcoal pb-[calc(62px+env(safe-area-inset-bottom))] text-[15px] text-white md:pb-0">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_1.5fr_1.2fr]">
        <div>
          <Image src="/images/brand/heavenly-pizza-logo-white.png" alt="Heavenly Pizza" width={200} height={125} className="logo-float" />
          <p className="mt-5 max-w-[30ch] text-white/75">Pizza, kottu, rice and cold drinks on Kithulampitiya Road, Galle.</p>
        </div>
        <nav aria-label="Footer"><h2 className={h}>Visit</h2><ul>
          {[["Our Menu", "/menu"], ["Slice Studio", "/studio"], ["About", "/ambience"], ["Gallery", "/gallery"], ["Reservations", "/reservations"]].map(([l, u]) => <li key={u}><Link href={u} className={a}>{l}</Link></li>)}
        </ul></nav>
        <nav aria-label="Menu categories"><h2 className={h}>Menu</h2><ul className="grid grid-cols-2 gap-x-6">
          {CATEGORIES.map((c) => <li key={c.id}><Link href={`/menu/${c.id}`} className={a}>{c.name}</Link></li>)}
        </ul></nav>
        <div><h2 className={h}>Contact</h2>
          <address className="not-italic text-white/75">
            {SITE.address}<br />{SITE.hours}<br />
            <a href={SITE.tel} className={a}>{SITE.phone}</a><br /><a href={`mailto:${SITE.email}`} className={a}>{SITE.email}</a><br />
            <a href={SITE.maps} target="_blank" rel="noopener noreferrer" className={a}>Google Maps</a><br /><a href={SITE.uberEats} target="_blank" rel="noopener noreferrer" className={a}>Uber Eats</a>
          </address>
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/15 py-6 text-[14px] text-white/65">
        <p>© 2026 Heavenly Pizza. {SERVICE_CHARGE_NOTICE}</p>
        <a href="#top" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-white">Back to top <ArrowUp size={16} /></a>
      </div>
    </footer>
  );
}
