import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/data/site";

const Pic = ({ src, alt, className }: { src: string; alt: string; className: string }) => (
  <div className={`relative ${className}`}><div data-mask className="absolute inset-0 overflow-hidden rounded-feature"><Image src={src} alt={alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" /></div></div>
);

export default function Experience({ level = "h2", more = true }: { level?: "h1" | "h2"; more?: boolean }) {
  const H = level;
  return (
    <section className="wrap py-16 sm:py-24">
      <div className="grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5 md:self-center">
          <H className="text-section" data-words>An evening at Heavenly Pizza</H>
          <p className="mt-4 max-w-[46ch] text-stone" data-rise>Come in past the garden and pick your spot. There are benches under the tree when the night is cool, and tables under warm pendant lamps inside.</p>
          <p className="mt-3 max-w-[46ch] text-stone" data-rise>You will find us on Kithulampitiya Road in Galle. {SITE.hours}.</p>
          <div className="mt-7 flex flex-wrap gap-3" data-rise>
            {more ? <Link href="/ambience" className="btn-primary">About the restaurant</Link> : <Link href="/reservations" className="btn-primary">Reserve a table</Link>}
            <a href={SITE.maps} target="_blank" rel="noopener noreferrer" className="btn-line">Get directions</a>
          </div>
        </div>
        <Pic src="/images/gallery/heavenly-pizza-galle-entrance.webp" alt="The entrance of Heavenly Pizza in Galle at night, with the counter and dining room lit" className="aspect-[4/3] md:col-span-7" />
        <Pic src="/images/gallery/heavenly-pizza-indoor-dining.webp" alt="Indoor dining room with a pendant lamp and a green counter" className="aspect-[3/4] md:col-span-4" />
        <Pic src="/images/gallery/fried-rice-with-egg.webp" alt="Fried rice with a fried egg and chilli paste, served at Heavenly Pizza" className="aspect-[4/3] md:col-span-8 md:aspect-auto" />
      </div>
    </section>
  );
}
