import Gallery from "@/components/Gallery";
import { JsonLd, crumbs, meta } from "@/lib/seo";

export const metadata = meta("/gallery", "Gallery | Heavenly Pizza Galle", "Photos of the garden, dining room and food at Heavenly Pizza in Galle, Sri Lanka.");

export default function Page() {
  return (
    <div className="pt-[68px] lg:pt-[76px]">
      <Gallery level="h1" />
      <JsonLd data={crumbs(["Home", "/"], ["Gallery", "/gallery"])} />
    </div>
  );
}
