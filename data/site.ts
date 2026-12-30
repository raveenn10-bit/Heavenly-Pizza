export const SITE = {
  name: "Heavenly Pizza",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://heavenlypizza.vercel.app",
  phone: "+94 71 111 89 89",
  tel: "tel:+94711118989",
  whatsapp: "https://wa.me/94711118989",
  email: "info@heavenlypizza.lk",
  website: "www.heavenlypizza.lk",
  address: "Kithulampitiya Road, Galle 80000",
  hours: "Open daily, 1:00 PM to 9:30 PM",
  maps: "https://maps.app.goo.gl/QsA7Hiq6sqVoaP8F6",
  uberEats: "https://www.ubereats.com/lk/store/heavenly-pizza-galle/SV1DJ9IwXcyz1lMebHDKxA",
  geo: { lat: 6.0639287, lng: 80.2155686 },
  google: { rating: "4.5", reviews: 64, checked: "December 2026" },
};

export type OrderMode = "Dine-In" | "Takeaway" | "Delivery";
export const ORDER_MODES: OrderMode[] = ["Dine-In", "Takeaway", "Delivery"];

export const SERVICE_CHARGE_RATE = 0.1;
export const SERVICE_CHARGE_NOTICE = "All prices are subject to an additional 10% service charge.";
/** The printed menu applies the charge to all prices. Set a mode to false if the restaurant confirms it is exempt. */
export const SERVICE_CHARGE_APPLIES: Record<OrderMode, boolean> = {
  "Dine-In": true,
  Takeaway: true,
  Delivery: true,
};
