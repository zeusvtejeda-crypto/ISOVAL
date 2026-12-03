import { CartProvider } from "@/lib/cart";
import Preloader from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";
import ThemeShift from "@/components/ThemeShift";
import Cursor from "@/components/Cursor";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import { SceneBrownie, SceneGift, ScenePresentations } from "@/components/Story";
import Catalog from "@/components/Catalog";
import Corporate from "@/components/Corporate";
import Conversion from "@/components/Conversion";
import Marquee from "@/components/Marquee";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import FloatingCTA from "@/components/FloatingCTA";

export default function Home() {
  return (
    <CartProvider>
      <Preloader />
      <SmoothScroll />
      <ThemeShift />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <SceneBrownie />
        <SceneGift />
        <ScenePresentations />
        <Catalog />
        <Corporate />
        <Conversion />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingCTA />
    </CartProvider>
  );
}
