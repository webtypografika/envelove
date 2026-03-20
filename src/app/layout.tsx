import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
// Font @font-face rules served dynamically from /api/fonts/css (DB-backed)
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartProvider } from "@/components/CartProvider";
import { CookieConsent } from "@/components/CookieConsent";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";

const inter = Inter({
  subsets: ["latin", "greek"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Stamp.gr - Σφραγίδες Online σε Πραγματικό Χρόνο",
    template: "%s | Stamp.gr",
  },
  description:
    "Σχεδιάστε και παραγγείλετε τη σφραγίδα σας online. Αυτόματες, στρογγυλές, τετράγωνες, τσέπης. Αποστολή εντός 24 ωρών πανελλαδικά.",
  keywords: [
    "σφραγίδες",
    "σφραγίδα online",
    "stamp",
    "trodat",
    "αυτόματη σφραγίδα",
    "σφραγίδα εταιρείας",
  ],
  metadataBase: new URL("https://www.stamp.gr"),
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
    title: "Stamp.gr - Σφραγίδες Online",
    description:
      "Σχεδιάστε τη σφραγίδα σας σε πραγματικό χρόνο με τον online editor μας.",
    url: "https://www.stamp.gr",
    siteName: "Stamp.gr",
    locale: "el_GR",
    type: "website",
    images: [
      {
        url: "https://www.stamp.gr/images/logo.png",
        width: 800,
        height: 600,
        alt: "Stamp.gr — Σφραγίδες Online",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Stamp.gr - Σφραγίδες Online",
    description:
      "Σχεδιάστε και παραγγείλετε τη σφραγίδα σας online. Αποστολή εντός 24 ωρών.",
    images: ["https://www.stamp.gr/images/logo.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: "Stamp.gr",
  description:
    "Σχεδιάστε και παραγγείλετε τη σφραγίδα σας online. Αυτόματες, στρογγυλές, τετράγωνες, τσέπης. Αποστολή εντός 24 ωρών.",
  url: "https://www.stamp.gr",
  telephone: ["+302106728760", "+306932545983"],
  email: "orders@stamp.gr",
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
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.8",
    reviewCount: "127",
    bestRating: "5",
  },
  sameAs: [
    "https://www.facebook.com/stamp.gr",
    "https://www.instagram.com/stamp.gr",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="el" className={inter.className}>
      <head>
        <meta name="google-site-verification" content="NnX2h1GGBBr2lBrEENeGF3f4t63FHHH_x3CeHubOwg0" />
        {/* Google Fonts preconnect removed — Inter is self-hosted by Next.js */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="alternate" hrefLang="el" href="https://www.stamp.gr" />
        <link rel="alternate" hrefLang="x-default" href="https://www.stamp.gr" />
        {/* Editor fonts loaded dynamically in StampEditor component */}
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
