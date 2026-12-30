import { notFound } from "next/navigation";
import MenuBrowser from "@/components/MenuBrowser";
import { CATEGORIES, itemsIn } from "@/data/menu";
import { JsonLd, crumbs, menuLd, meta } from "@/lib/seo";

type Props = { params: Promise<{ category: string }> };
const find = async (p: Props["params"]) => { const { category } = await p; return CATEGORIES.find((c) => c.id === category); };

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ category: c.id }));

export async function generateMetadata({ params }: Props) {
  const c = await find(params);
  if (!c) return {};
  const names = itemsIn(c.id).slice(0, 4).map((i) => i.name).join(", ");
  return meta(`/menu/${c.id}`, `${c.name} Menu and Prices | Heavenly Pizza Galle`, `${c.blurb} See prices for ${names} and more at Heavenly Pizza, Galle.`);
}

export default async function CategoryPage({ params }: Props) {
  const c = await find(params);
  if (!c) notFound();
  return (
    <div className="pt-[68px] lg:pt-[76px]">
      <MenuBrowser key={c.id} initial={c.id} heading={<><h1 className="text-section">{c.name}</h1><p className="mt-2 max-w-[52ch] text-stone">{c.blurb}</p></>} />
      <JsonLd data={menuLd(c.id)} /><JsonLd data={crumbs(["Home", "/"], ["Menu", "/menu"], [c.name, `/menu/${c.id}`])} />
    </div>
  );
}
