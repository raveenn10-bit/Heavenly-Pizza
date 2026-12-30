import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/data/menu";
import { SITE } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/menu", ...CATEGORIES.map((c) => `/menu/${c.id}`), "/studio", "/ambience", "/gallery", "/reservations"].map((p) => ({ url: SITE.url + p }));
}
