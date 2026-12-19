import { CartProvider } from "@/lib/cart";
import Preloader from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";
import ThemeShift from "@/components/ThemeShift";
import FluidScroll from "@/components/FluidScroll";
import Cursor from "@/components/Cursor";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import { SceneCine } from "@/components/Story";
import ChocolateDrip from "@/components/ChocolateDrip";
import BoxOpen from "@/components/BoxOpen";
import Catalog from "@/components/Catalog";
import Corporate from "@/components/Corporate";
import Conversion from "@/components/Conversion";
import Occasions from "@/components/Occasions";
import Trust from "@/components/Trust";
import { OccasionProvider } from "@/lib/occasion";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import FloatingCTA from "@/components/FloatingCTA";

export default function Home() {
  return (
    <CartProvider><OccasionProvider>
      <Preloader />
      <SmoothScroll />
      <ThemeShift />
      <FluidScroll />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <ChocolateDrip />
        <SceneCine />
        <BoxOpen />
        <Occasions />
        <Catalog />
        <Trust />
        <Faq />
        <Corporate />
        <Conversion />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingCTA />
    </OccasionProvider></CartProvider>
  );
}
