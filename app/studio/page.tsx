import Studio from "@/components/Studio";
import { JsonLd, crumbs, meta } from "@/lib/seo";

export const metadata = meta("/studio", "Slice Studio: Build Your Own Pizza | Heavenly Pizza Galle", "Choose your size, crust, heat and toppings, watch your pizza take shape in 3D, and order it from Heavenly Pizza in Galle.");

export default function Page() {
  return (
    <div className="pt-[68px] lg:pt-[76px]">
      <Studio level="h1" />
      <JsonLd data={crumbs(["Home", "/"], ["Slice Studio", "/studio"])} />
    </div>
  );
}
