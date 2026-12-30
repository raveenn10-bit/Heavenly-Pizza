import Contact from "@/components/Contact";
import Reservation from "@/components/Reservation";
import { JsonLd, crumbs, meta } from "@/lib/seo";

export const metadata = meta("/reservations", "Reserve a Table | Heavenly Pizza Galle", "Request a garden or indoor table at Heavenly Pizza, Kithulampitiya Road, Galle. Confirmed by the restaurant on WhatsApp.");

export default function Page() {
  return (
    <div className="pt-[68px] lg:pt-[76px]">
      <Reservation level="h1" /><Contact />
      <JsonLd data={crumbs(["Home", "/"], ["Reservations", "/reservations"])} />
    </div>
  );
}
