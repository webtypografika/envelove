import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
// Font @font-face rules served dynamically from /api/fonts/css (DB-backed)
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartProvider } from "@/components/CartProvider";
import { CookieConsent } from "@/components/CookieConsent";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";

const manrope = Manrope({
  subsets: ["latin", "greek"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Envelove.gr - Προσκλητήρια Online",
    template: "%s | Envelove.gr",
  },
  description:
    "Βρείτε και παραγγείλετε προσκλητήρια γάμου, βάπτισης, αρραβώνα. Μοναδικά σχέδια, ποιοτική εκτύπωση, αποστολή πανελλαδικά.",
  keywords: [
    "προσκλητήρια",
    "προσκλητήρια γάμου",
    "προσκλητήρια βάπτισης",
    "προσκλήσεις",
    "wedding invitations",
    "envelove",
  ],
  metadataBase: new URL("https://www.envelove.gr"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [
      { url: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    ],
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Envelove.gr - Προσκλητήρια Online",
    description:
      "Βρείτε μοναδικά προσκλητήρια γάμου, βάπτισης και αρραβώνα. Ποιοτική εκτύπωση, αποστολή πανελλαδικά.",
    url: "https://www.envelove.gr",
    siteName: "Envelove.gr",
    locale: "el_GR",
    type: "website",
    images: [
      {
        url: "https://www.envelove.gr/images/logo.png",
        width: 800,
        height: 600,
        alt: "Envelove.gr — Προσκλητήρια Online",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Envelove.gr - Προσκλητήρια Online",
    description:
      "Βρείτε και παραγγείλετε μοναδικά προσκλητήρια γάμου, βάπτισης, αρραβώνα. Αποστολή πανελλαδικά.",
    images: ["https://www.envelove.gr/images/logo.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: "Envelove.gr",
  description:
    "Βρείτε και παραγγείλετε μοναδικά προσκλητήρια γάμου, βάπτισης, αρραβώνα. Ποιοτική εκτύπωση, αποστολή πανελλαδικά.",
  url: "https://www.envelove.gr",
  telephone: ["+302106728760", "+306932545983"],
  email: "info@envelove.gr",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Καπετάν Χρονά 17",
    addressLocality: "Αθήνα",
    postalCode: "11525",
    addressRegion: "Αττική",
    addressCountry: "GR",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 37.9908,
    longitude: 23.7731,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "15:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Wednesday",
      opens: "09:00",
      closes: "17:00",
    },
  ],
  priceRange: "€€",
  currenciesAccepted: "EUR",
  paymentAccepted: "Cash, Credit Card, PayPal, Bank Transfer",
  areaServed: {
    "@type": "Country",
    name: "Greece",
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: "+302106728760",
      contactType: "customer service",
      availableLanguage: "Greek",
    },
    {
      "@type": "ContactPoint",
      telephone: "+306932545983",
      contactType: "sales",
      availableLanguage: "Greek",
    },
  ],
  sameAs: [
    "https://www.facebook.com/envelove.gr",
    "https://www.instagram.com/envelove.gr",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="el" className={manrope.className}>
      <head>
        {/* Google Fonts preconnect removed — Inter is self-hosted by Next.js */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="alternate" hrefLang="el" href="https://www.envelove.gr" />
        <link rel="alternate" hrefLang="x-default" href="https://www.envelove.gr" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <GoogleAnalytics />
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CookieConsent />
        </CartProvider>
      </body>
    </html>
  );
}
