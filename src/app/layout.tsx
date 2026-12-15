import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Motion } from "@/components/Motion";
import { KUTA, SITE_URL } from "@/lib/site";

/* Hind: the closest open match to the Frutiger lettering in the BIMC logo.
   Ascent and descent are trimmed so caps sit centred in buttons and tabs. */
const hind = localFont({
  src: [
    { path: "../fonts/hind-400.woff2", weight: "400" },
    { path: "../fonts/hind-500.woff2", weight: "500" },
    { path: "../fonts/hind-600.woff2", weight: "600" },
    { path: "../fonts/hind-700.woff2", weight: "700" },
  ],
  variable: "--font-hind",
  display: "swap",
  declarations: [
    { prop: "ascent-override", value: "98%" },
    { prop: "descent-override", value: "31%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

const description =
  "Internationally accredited hospital in Kuta, 7 minutes from Ngurah Rai Airport. 24-hour emergency and trauma care, robotic knee surgery, 54 specialists and visa medicals.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "BIMC Hospital Kuta | 24-hour emergency hospital in Bali", template: "%s | BIMC Hospital Kuta" },
  description,
  openGraph: { type: "website", siteName: KUTA.name, locale: "en_GB", images: [{ url: "/img/bimc-kuta-location.webp", width: 1600, height: 1118, alt: "BIMC Hospital Kuta" }] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#0360a9", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Hospital",
  name: KUTA.name,
  url: SITE_URL,
  image: `${SITE_URL}/img/bimc-kuta-location.webp`,
  telephone: KUTA.call,
  email: KUTA.email,
  foundingDate: "1998-07-27",
  openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "00:00", closes: "23:59" },
  address: { "@type": "PostalAddress", streetAddress: "Jl. Bypass Ngurah Rai No 100X", addressLocality: "Kuta", addressRegion: "Bali", postalCode: "80361", addressCountry: "ID" },
  hasMap: KUTA.maps,
  availableService: ["Emergency and trauma care", "Robotic knee surgery", "Visa medical check-up", "Dental care", "Home care"].map((name) => ({ "@type": "MedicalProcedure", name })),
  contactPoint: [
    { "@type": "ContactPoint", telephone: KUTA.emergency, contactType: "emergency" },
    { "@type": "ContactPoint", telephone: KUTA.call, contactType: "customer service" },
  ],
  sameAs: Object.values(KUTA.social),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={hind.variable}>
      <body>
        <a href="#main" className="slab slab--white fixed left-4 top-3 z-[100] -translate-y-24 focus:translate-y-0">Skip to content</a>
        <Motion>
          <Header />
          <main id="main" className="grid [&>*]:min-w-0">{children}</main>
          <Footer />
        </Motion>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
