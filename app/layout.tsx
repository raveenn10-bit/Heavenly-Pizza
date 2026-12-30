import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ReactNode } from "react";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ItemDialog from "@/components/ItemDialog";
import Motion from "@/components/Motion";
import Toast from "@/components/Toast";
import { CartProvider } from "@/context/CartContext";
import { SITE } from "@/data/site";
import { JsonLd, meta, restaurant } from "@/lib/seo";
import "./globals.css";

const manrope = localFont({ src: "./fonts/manrope.woff2", weight: "200 800", variable: "--font-manrope", display: "swap" });
const playfair = localFont({ src: [{ path: "./fonts/playfair.woff2", weight: "400 900", style: "normal" }, { path: "./fonts/playfair-italic.woff2", weight: "400 900", style: "italic" }], variable: "--font-playfair", display: "swap", adjustFontFallback: "Times New Roman" });

export const metadata: Metadata = { ...meta("/", "Heavenly Pizza | Pizza Restaurant in Galle, Sri Lanka", "Pizza, burgers, cheese kottu, fried rice and mocktails on Kithulampitiya Road, Galle. See the menu, build your own pizza, order on WhatsApp or reserve a table."), metadataBase: new URL(SITE.url) };
export const viewport: Viewport = { themeColor: "#211C18", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning id="top" data-scroll-behavior="smooth" className={`${manrope.variable} ${playfair.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.hp)document.documentElement.classList.add("no-intro");sessionStorage.hp=1}catch(e){}` }} />
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <ItemDialog />
          <CartDrawer />
          <Toast />
          <Motion />
        </CartProvider>
        <JsonLd data={restaurant} />
      </body>
    </html>
  );
}
