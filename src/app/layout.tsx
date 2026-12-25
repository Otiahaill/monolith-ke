import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { BagDrawer, FloatingBag } from "@/components/BagChrome";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { StoreProvider } from "@/components/StoreProvider";
import { resolveAdminPasscode } from "@/lib/auth";
import { getSettings, listProducts } from "@/lib/storage";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const sans = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
});

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-serif",
});

const siteUrl = getSiteUrl();

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Monolith KE — Light & Burning Light",
    template: "%s · Monolith KE",
  },
  description:
    "Hand-cast architectural concrete candles and Edison filament lamps from the Monolith KE studio in Nairobi. Prices in KES.",
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "Monolith KE — Light & Burning Light",
    description: "Hand-cast concrete lighting and candles. Studio Nairobi. Prices in KES.",
    type: "website",
    siteName: "Monolith KE",
    images: [{ url: "/og-monolith.png", width: 1200, height: 630, type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Monolith KE — Light & Burning Light",
    description: "Hand-cast concrete lighting and candles. Studio Nairobi.",
    images: ["/og-monolith.png"],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, products] = await Promise.all([getSettings(), listProducts()]);
  const { usingDevFallback } = resolveAdminPasscode();

  return (
    <html lang="en-GB" data-theme="dark" suppressHydrationWarning className={`${sans.variable} ${serif.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('monolith-theme');if(t!=='light'&&t!=='dark')t='dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`,
          }}
        />
        <JsonLd products={products} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {usingDevFallback ? (
          <div className="banner">
            Local development is using the fallback admin passcode. Set ADMIN_PASSCODE before
            production.
          </div>
        ) : null}
        <div className="announce">
          Batch 01 Edison lamps — {settings.batchRemaining} of {settings.batchTotal} remaining.
          Hand-cast in Nairobi.
        </div>
        <StoreProvider settings={settings}>
          <Header />
          {children}
          <Footer />
          <FloatingBag />
          <BagDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
