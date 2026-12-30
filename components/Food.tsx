import Image from "next/image";
import { CupSoda, IceCreamBowl, UtensilsCrossed } from "lucide-react";
import { MenuItem, MenuOption, itemPhoto } from "@/data/menu";

/** An item's photo, or a quiet placeholder until one is added */
export default function Food({ item, option, sizes, className = "" }: { item: MenuItem; option?: MenuOption; sizes: string; className?: string }) {
  const src = itemPhoto(item, option);
  if (src) return <Image key={src} src={src} alt={`${item.name} at Heavenly Pizza, Galle`} fill sizes={sizes} className={`object-cover ${className}`} />;
  const Icon = item.category === "soft-drinks" ? CupSoda : item.category === "desserts" ? IceCreamBowl : UtensilsCrossed;
  return (
    <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-ivory-deep text-[#B9A078]">
      <Icon className="h-[22%] w-[22%]" strokeWidth={1.1} />
    </span>
  );
}
