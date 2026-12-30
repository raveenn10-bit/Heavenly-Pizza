import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryId, menuPhoto as m } from "@/data/menu";

const TILES: { name: string; id: CategoryId; src: string; span: string }[] = [
  { name: "Pizza", id: "pizza", src: m("pizza/premium/heavenly-mix-pizza"), span: "col-span-2 row-span-2" },
  { name: "Burgers", id: "burgers", src: m("burgers/cheesy-crispy-chicken-burger"), span: "" },
  { name: "Wraps", id: "wraps", src: m("wraps/crispy-chicken-wrap"), span: "" },
  { name: "Crispy Chicken & Bites", id: "crispy-chicken", src: m("crispy-chicken/crispy-chicken-4-pcs"), span: "col-span-2" },
  { name: "Pasta & Lasagna", id: "pasta", src: m("lasagna/chicken-lasagna"), span: "" },
  { name: "Cheese Kottu", id: "kottu", src: m("kottu/mixed-cheese-kottu"), span: "" },
  { name: "Fried Rice", id: "fried-rice", src: m("fried-rice/crispy-chicken-fried-rice"), span: "" },
  { name: "Mocktails", id: "mocktails", src: m("mocktails/strawberry-mojito"), span: "" },
  { name: "Smoothies & Fruit Juice", id: "smoothies", src: m("fruit-juice/mango-juice"), span: "" },
  { name: "Bubble Tea & Milkshakes", id: "bubble-tea", src: m("bubble-tea/caramel-bubble-tea"), span: "" },
  { name: "Desserts", id: "desserts", src: m("desserts/lava-cake"), span: "col-span-2" },
];

export default function Bento() {
  return (
    <section id="favourites" className="wrap py-16 sm:py-24">
      <h2 className="text-section" data-words>Find Your Favourite</h2>
      <div className="mt-8 grid auto-rows-[44vw] grid-cols-2 gap-3 sm:gap-4 md:auto-rows-[17vw] md:grid-cols-4 2xl:auto-rows-[260px]" data-stagger>
        {TILES.map((t) => (
          <Link key={t.id} href={`/menu/${t.id}`} className={`group relative overflow-hidden rounded-feature bg-charcoal text-white ${t.span}`}>
            <Image src={t.src} alt="" fill data-drift sizes={t.span ? "(min-width:768px) 50vw, 100vw" : "(min-width:768px) 25vw, 50vw"} className="!-top-[7%] !h-[114%] object-cover" />
            <span className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/80 via-black/40 to-transparent p-4 pb-10 sm:p-5 sm:pb-12">
              <span className={`font-serif font-semibold leading-tight ${t.id === "pizza" ? "text-[28px] sm:text-[40px]" : "text-[17px] sm:text-[21px]"}`}>{t.name}</span>
              <ArrowUpRight size={20} className="mt-1 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
