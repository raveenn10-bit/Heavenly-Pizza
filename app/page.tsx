import Beverages from "@/components/Beverages";
import Bento from "@/components/Bento";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import MenuBrowser from "@/components/MenuBrowser";
import Reservation from "@/components/Reservation";
import Signatures from "@/components/Signatures";
import Studio from "@/components/Studio";

export default function Home() {
  return (
    <>
      <Hero />
      <Bento />
      <Signatures />
      <MenuBrowser initial="pizza" heading={<h2 className="text-section" data-words>The full menu</h2>} />
      <Studio />
      <Experience />
      <Beverages />
      <Gallery />
      <Reservation />
      <Contact />
    </>
  );
}
