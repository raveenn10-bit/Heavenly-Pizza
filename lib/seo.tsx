import type { Metadata } from "next";
import { CATEGORIES, CategoryId, MenuItem, itemPhoto, itemsIn, summary } from "@/data/menu";
import { SITE } from "@/data/site";

export const meta = (path: string, title: string, description: string): Metadata => ({
  title, description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: SITE.name, type: "website", locale: "en_LK", images: [{ url: "/images/brand/share.jpg", width: 1200, height: 630, alt: "Heavenly Pizza, Galle" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/brand/share.jpg"] },
});

export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);

export const restaurant = {
  "@context": "https://schema.org", "@type": "Restaurant", "@id": `${SITE.url}/#restaurant`,
  name: SITE.name, url: SITE.url, telephone: "+94711118989", email: SITE.email, image: `${SITE.url}/images/gallery/heavenly-pizza-galle-entrance.webp`,
  servesCuisine: ["Pizza", "Sri Lankan"], currenciesAccepted: "LKR", hasMenu: `${SITE.url}/menu`, hasMap: SITE.maps, acceptsReservations: `${SITE.url}/reservations`, sameAs: [SITE.uberEats],
  address: { "@type": "PostalAddress", streetAddress: "Kithulampitiya Road", addressLocality: "Galle", postalCode: "80000", addressCountry: "LK" },
  geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
  openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "13:00", closes: "21:30" },
};

const itemLd = (i: MenuItem) => ({
  "@type": "MenuItem", name: i.name, description: summary(i),
  ...(itemPhoto(i) && { image: SITE.url + itemPhoto(i) }),
  ...(i.tags?.includes("veg") && { suitableForDiet: "https://schema.org/VegetarianDiet" }),
  offers: (i.options ?? [{ label: "", price: i.price }]).map((o) => ({ "@type": "Offer", ...(o.label && { name: o.label }), price: o.price, priceCurrency: "LKR" })),
});
const section = (id: CategoryId) => ({ "@type": "MenuSection", name: CATEGORIES.find((c) => c.id === id)!.name, hasMenuItem: itemsIn(id).map(itemLd) });
export const menuLd = (id?: CategoryId) => ({ "@context": "https://schema.org", "@type": "Menu", name: "Heavenly Pizza menu", url: `${SITE.url}/menu${id ? `/${id}` : ""}`, inLanguage: "en", hasMenuSection: id ? [section(id)] : CATEGORIES.map((c) => section(c.id)) });
export const crumbs = (...list: [string, string][]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE.url + path })) });
