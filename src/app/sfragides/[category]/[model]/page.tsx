import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { stampModels, categoryLabels, slugToCategory, categorySlug } from "@/data/stamps";
import { getProduct, getProducts } from "@/data/get-products";
import { ProductConfigurator } from "@/components/ProductConfigurator";
import { RelatedProducts } from "@/components/RelatedProducts";

export const revalidate = 3600; // ISR: ανανέωση κάθε 1 ώρα

type Params = Promise<{ category: string; model: string }>;
type SearchParams = Promise<{ reorderItem?: string; adminEditItem?: string }>;

export async function generateStaticParams() {
  return stampModels.map((stamp) => ({
    category: categorySlug[stamp.category],
    model: stamp.slug,
  }));
}

function buildProductMetaTitle(stamp: { name: string; maxLines: number; widthMm: number; heightMm: number; category: string; shape: string }): string {
  if (stamp.category === "pen") {
    return `${stamp.name} — Σφραγίδα Στυλό | Stamp.gr`;
  }
  if (stamp.category === "signs") {
    return `${stamp.name} — Χαραγμένη Επιγραφή ${stamp.widthMm}×${stamp.heightMm}mm | Stamp.gr`;
  }
  if (stamp.shape === "round") {
    return `${stamp.name} — Στρογγυλή Ø${stamp.widthMm}mm | Stamp.gr`;
  }
  if (stamp.category === "pocket") {
    return `${stamp.name} — Σφραγίδα Τσέπης ${stamp.maxLines} Γραμμών | Stamp.gr`;
  }
  return `${stamp.name} — ${stamp.maxLines} Γραμμών ${stamp.widthMm}×${stamp.heightMm}mm | Stamp.gr`;
}

function buildProductMetaDescription(stamp: { description: string }): string {
  const firstSentence = stamp.description.split(/\.\s/)[0];
  return firstSentence.length > 160
    ? firstSentence.slice(0, 157) + "..."
    : firstSentence + ".";
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { category: slug, model: modelSlug } = await params;
  const catKey = slugToCategory[slug];
  const stamp = await getProduct(modelSlug, catKey);
  if (!stamp) return {};

  const catSlug = categorySlug[stamp.category] || slug;
  const url = `https://www.stamp.gr/sfragides/${catSlug}/${stamp.slug}`;
  const metaTitle = buildProductMetaTitle(stamp);
  const metaDescription = buildProductMetaDescription(stamp);

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url,
      type: "website",
      images: [
        {
          url: `https://www.stamp.gr${stamp.image}`,
          width: 800,
          height: 600,
          alt: stamp.name,
        },
      ],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Params;
}) {
  const { category: slug, model: modelSlug } = await params;
  const catKey = slugToCategory[slug];
  const [stamp, allProducts] = await Promise.all([
    getProduct(modelSlug, catKey),
    getProducts(),
  ]);

  if (!stamp) {
    notFound();
  }

  const catSlug = categorySlug[stamp.category] || slug;

  // Build product characteristics for the info section
  const brandName = stamp.category === "pen" ? "Goldring" : "Trodat";
  const mechanismLabel = stamp.category === "signs"
    ? "Laser χάραξη σε μεταλλική πλάκα"
    : stamp.category === "pen"
      ? "Στυλό με ενσωματωμένη σφραγίδα"
      : stamp.category === "pocket"
        ? "Φορητός μηχανισμός τσέπης (αυτομελανούμενη)"
        : "Αυτόματος (αυτομελανούμενη)";
  const sizeLabel = stamp.shape === "round"
    ? `Διάμετρος: Ø${stamp.widthMm}mm`
    : `Αποτύπωμα: ${stamp.widthMm} × ${stamp.heightMm} mm`;
  const idealForMap: Record<string, string> = {
    classic: "Ελεύθερους επαγγελματίες, εταιρείες, λογιστικά γραφεία — ονοματεπώνυμο, ΑΦΜ, διεύθυνση, τηλέφωνο, email.",
    round: "Εταιρείες, συλλόγους, σωματεία, δημόσιο — κυκλικό κείμενο με λογότυπο στο κέντρο.",
    pocket: "Γιατρούς, μηχανικούς, δικηγόρους, πωλητές — επαγγελματίες εν κινήσει.",
    square: "Λογότυπα, QR codes, σφραγίδες ελέγχου, branding εγγράφων.",
    pen: "Δικηγόρους, γιατρούς, στελέχη — ιδανικό δώρο για επαγγελματίες.",
    signs: "Γραφεία, ιατρεία, δικηγορικά γραφεία, εισόδους επιχειρήσεων.",
  };

  return (
    <div className="mx-auto px-4 py-12" style={{ maxWidth: "1400px" }}>
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-blue-500">
          Αρχική
        </Link>
        {" / "}
        {stamp.category !== "signs" && (
          <>
            <Link href="/sfragides" className="hover:text-blue-500">
              Σφραγίδες
            </Link>
            {" / "}
          </>
        )}
        <Link
          href={`/sfragides/${catSlug}`}
          className="hover:text-blue-500"
        >
          {categoryLabels[stamp.category]}
        </Link>
        {" / "}
        <span className="text-gray-700">{stamp.name}</span>
      </nav>

      <Suspense>
        <ProductConfigurator stamp={stamp} />
      </Suspense>

      {/* Visible product description for SEO */}
      <section className="mt-12 max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          {stamp.name} — {categoryLabels[stamp.category]}
        </h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          {stamp.description}
        </p>

        <h3 className="text-lg font-semibold text-gray-700 mb-3">Χαρακτηριστικά</h3>
        <ul className="list-disc list-inside text-gray-600 space-y-1.5 mb-6">
          <li>{sizeLabel}</li>
          <li>Γραμμές: Έως {stamp.maxLines}</li>
          <li>Μηχανισμός: {mechanismLabel}</li>
          {stamp.category !== "signs" && stamp.category !== "pen" && (
            <li>Ταμπόν: Ενσωματωμένο, αντικαταστάσιμο</li>
          )}
          {stamp.inkColors.length > 0 && (
            <li>Χρώματα μελανιού: {stamp.inkColors.map(c =>
              c === "blue" ? "Μπλε" : c === "black" ? "Μαύρο" : c === "red" ? "Κόκκινο" : "Πράσινο"
            ).join(", ")}</li>
          )}
          <li>Κατασκευή: {brandName}{stamp.category !== "pen" ? ", Αυστρία" : ""}</li>
        </ul>

        <h3 className="text-lg font-semibold text-gray-700 mb-3">Ιδανική για</h3>
        <p className="text-gray-600">
          {idealForMap[stamp.category] || "Επαγγελματίες και εταιρείες."}
        </p>
      </section>

      <RelatedProducts
        currentSlug={stamp.slug}
        category={stamp.category}
        allProducts={allProducts}
      />

      {/* Structured data for Google */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "Product",
              name: stamp.name,
              description: stamp.description,
              image: `https://www.stamp.gr${stamp.image}`,
              brand: {
                "@type": "Brand",
                name: brandName,
              },
              mpn: stamp.id,
              offers: {
                "@type": "Offer",
                url: `https://www.stamp.gr/sfragides/${catSlug}/${stamp.slug}`,
                priceCurrency: "EUR",
                price: stamp.price,
                availability: "https://schema.org/InStock",
                seller: {
                  "@type": "Organization",
                  name: "Stamp.gr",
                },
                deliveryLeadTime: {
                  "@type": "QuantitativeValue",
                  value: "1",
                  unitCode: "DAY",
                  description: "Αποστολή εντός 24 ωρών (κατασκευή & παράδοση σε courier)",
                },
                hasMerchantReturnPolicy: {
                  "@type": "MerchantReturnPolicy",
                  applicableCountry: "GR",
                  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
                  merchantReturnDays: 0,
                },
                shippingDetails: {
                  "@type": "OfferShippingDetails",
                  shippingDestination: {
                    "@type": "DefinedRegion",
                    addressCountry: "GR",
                  },
                  shippingRate: {
                    "@type": "MonetaryAmount",
                    value: "5.00",
                    currency: "EUR",
                  },
                  deliveryTime: {
                    "@type": "ShippingDeliveryTime",
                    handlingTime: {
                      "@type": "QuantitativeValue",
                      minValue: 0,
                      maxValue: 1,
                      unitCode: "DAY",
                    },
                    transitTime: {
                      "@type": "QuantitativeValue",
                      minValue: 1,
                      maxValue: 3,
                      unitCode: "DAY",
                    },
                  },
                },
              },
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: "4.8",
                reviewCount: "127",
                bestRating: "5",
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Αρχική", item: "https://www.stamp.gr" },
                ...(stamp.category !== "signs" ? [{ "@type": "ListItem", position: 2, name: "Σφραγίδες", item: "https://www.stamp.gr/sfragides" }] : []),
                { "@type": "ListItem", position: stamp.category !== "signs" ? 3 : 2, name: categoryLabels[stamp.category], item: `https://www.stamp.gr/sfragides/${catSlug}` },
                { "@type": "ListItem", position: stamp.category !== "signs" ? 4 : 3, name: stamp.name },
              ],
            },
          ]),
        }}
      />
    </div>
  );
}
