import Beverages from "@/components/Beverages";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import { JsonLd, crumbs, meta } from "@/lib/seo";

export const metadata = meta("/ambience", "About the Restaurant | Heavenly Pizza Galle", "Garden benches under the tree and warm indoor tables on Kithulampitiya Road. Visit Heavenly Pizza in Galle, open daily from 1:00 PM to 9:30 PM.");

export default function Page() {
  return (
    <div className="pt-[68px] lg:pt-[76px]">
      <Experience level="h1" more={false} /><Beverages /><Contact />
      <JsonLd data={crumbs(["Home", "/"], ["About", "/ambience"])} />
    </div>
  );
}
