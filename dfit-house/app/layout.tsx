import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/Cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";
import { getData } from "@/lib/store";
import CartDrawer from "@/components/CartDrawer";
import Motion from "@/components/Motion";
const serif = Fraunces({ subsets: ["latin"], variable: "--serif", display: "swap" });
const sans = Manrope({ subsets: ["latin"], variable: "--sans", display: "swap" });
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "D Fit House | Comida saludable y desayunos en Tepic",
  description: "Descubre el menú de D Fit House en Tepic: desayunos, bowls, ensaladas y platillos con opciones de proteína. Consulta los precios y realiza tu pedido por WhatsApp.",
  alternates: { canonical: "/" },
  icons: { icon: "/img/logo.png" },
  robots: SITE.live ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", locale: "es_MX", siteName: "D Fit House", title: "D Fit House | Comida saludable y desayunos en Tepic", url: SITE.url, images: ["/img/logo.png"] },
  twitter: { card: "summary", title: "D Fit House | Tepic" },
};
export const viewport: Viewport = { themeColor: "#143D2B", viewportFit: "cover" };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const wa = (await getData()).settings.wa.replace(/\D/g, "");
  return (
    <html lang="es" className={`${serif.variable} ${sans.variable}`}><head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /></head><body>
      <a className="skip" href="#main">Saltar al contenido</a>
      <CartProvider wa={wa}><Header /><main id="main">{children}</main><Footer wa={wa} /><CartDrawer /><Motion /></CartProvider>
    </body></html>
  );
}
