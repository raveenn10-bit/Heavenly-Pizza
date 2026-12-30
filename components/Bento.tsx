import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryId } from "@/data/menu";

const c = (n: string) => `/images/categories/${n}.webp`;
const m = (n: string) => `/images/menu/${n}.webp`;
const TILES: { name: string; id: CategoryId; src: string; span: string; pos?: string }[] = [
  { name: "Pizza", id: "pizza", src: c("pizza"), span: "col-span-2 row-span-2", pos: "object-[82%_center]" },
  { name: "Burgers", id: "burgers", src: m("burgers/cheesy-crispy-chicken-burger"), span: "" },
  { name: "Wraps", id: "wraps", src: m("wraps/crispy-chicken-wrap"), span: "" },
  { name: "Crispy Chicken & Bites", id: "crispy-chicken", src: c("crispy-chicken"), span: "col-span-2", pos: "object-right" },
  { name: "Pasta & Lasagna", id: "pasta", src: m("lasagna/chicken-lasagna"), span: "" },
  { name: "Cheese Kottu", id: "kottu", src: m("kottu/mixed-cheese-kottu"), span: "" },
  { name: "Fried Rice", id: "fried-rice", src: m("fried-rice/crispy-chicken-fried-rice"), span: "" },
  { name: "Mocktails", id: "mocktails", src: m("mocktails/strawberry-mojito"), span: "" },
  { name: "Smoothies & Fruit Juice", id: "smoothies", src: m("fruit-juice/mango-juice"), span: "" },
  { name: "Bubble Tea & Milkshakes", id: "bubble-tea", src: m("bubble-tea/caramel-bubble-tea"), span: "" },
  { name: "Desserts", id: "desserts", src: c("desserts"), span: "col-span-2", pos: "object-right" },
];

export default function Bento() {
  return (
    <section id="favourites" className="wrap py-16 sm:py-24">
      <h2 className="text-section" data-rise>Find Your Favourite</h2>
      <div className="mt-8 grid auto-rows-[44vw] grid-cols-2 gap-3 sm:gap-4 md:auto-rows-[23vw] md:grid-cols-4 2xl:auto-rows-[320px]" data-stagger>
        {TILES.map((t) => (
          <Link key={t.id} href={`/menu/${t.id}`} className={`group relative overflow-hidden rounded-feature bg-[#DDD0BD] ${t.span}`}>
            <Image src={t.src} alt="" fill sizes={t.span ? "(min-width:768px) 50vw, 100vw" : "(min-width:768px) 25vw, 50vw"} className={`zoom object-cover ${t.pos ?? "translate-y-[7%]"}`} />
            <span className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-[#EDE4D6] via-[#EDE4D6]/80 to-transparent p-4 pb-10 sm:p-5 sm:pb-12">
              <span className={`font-serif font-semibold leading-tight ${t.id === "pizza" ? "text-[28px] sm:text-[40px]" : "text-[17px] sm:text-[21px]"}`}>{t.name}</span>
              <ArrowUpRight size={20} className="mt-1 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
