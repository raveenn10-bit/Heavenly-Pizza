import MenuBrowser from "@/components/MenuBrowser";
import { JsonLd, crumbs, menuLd, meta } from "@/lib/seo";

export const metadata = meta("/menu", "Menu and Prices | Heavenly Pizza Galle", "The full Heavenly Pizza menu with LKR prices: 16 pizzas, burgers, wraps, pasta, cheese kottu, fried rice, crispy chicken, drinks and desserts.");

export default function MenuPage() {
  return (
    <div className="pt-[68px] lg:pt-[76px]">
      <MenuBrowser heading={<><h1 className="text-section">Our Menu</h1><p className="mt-2 text-stone">66 dishes and drinks, with prices in Sri Lankan rupees.</p></>} />
      <JsonLd data={menuLd()} /><JsonLd data={crumbs(["Home", "/"], ["Menu", "/menu"])} />
    </div>
  );
}
