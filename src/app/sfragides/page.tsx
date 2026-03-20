import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { categoryLabels, categoryDescriptions, categorySlug } from "@/data/stamps";
import { getProducts } from "@/data/get-products";
import type { StampCategory } from "@/types/stamp";

export const metadata: Metadata = {
  title: "Σφραγίδες Online",
  description:
    "Αυτόματες, στρογγυλές, τετράγωνες, τσέπης και στυλό σφραγίδες. Σχεδιάστε online και παραλάβετε σε 24 ώρες.",
  openGraph: {
    title: "Σφραγίδες Online | Stamp.gr",
    description:
      "Αυτόματες, στρογγυλές, τετράγωνες, τσέπης και στυλό σφραγίδες. Σχεδιάστε online και παραλάβετε σε 24 ώρες.",
    url: "https://www.stamp.gr/sfragides",
    images: [
      {
        url: "https://www.stamp.gr/images/stamps/printy-4912.jpg",
        width: 800,
        height: 600,
        alt: "Σφραγίδες Online — Stamp.gr",
      },
    ],
  },
};

const categories: { key: StampCategory; icon: string }[] = [
  { key: "classic", icon: "🔲" },
  { key: "round", icon: "⭕" },
  { key: "pocket", icon: "📱" },
  { key: "square", icon: "⬛" },
  { key: "pen", icon: "🖊️" },
];

export default async function SfragidesPage() {
  const allProducts = await getProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-4 text-gray-700">Σφραγίδες</h1>
      <p className="text-gray-500 text-lg mb-10 max-w-2xl">
        Επιλέξτε κατηγορία σφραγίδας και σχεδιάστε online με τον editor μας.
        Αποστολή εντός 24 ωρών πανελλαδικά.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          const models = allProducts.filter((m) => m.category === cat.key);
          const minPrice = Math.min(...models.map((m) => m.price));
          const maxPrice = Math.max(...models.map((m) => m.price));

          return (
            <Link
              key={cat.key}
              href={`/sfragides/${categorySlug[cat.key]}`}
              className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition group overflow-hidden flex flex-col"
            >
              <div className="bg-white h-48 flex items-center justify-center p-4">
                <Image
                  src={models[0].image}
                  alt={categoryLabels[cat.key]}
                  width={300}
                  height={300}
                  className="object-contain h-full w-auto"
                />
              </div>
              <div className="p-6 bg-blue-50 flex flex-col flex-1">
                <h2 className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 mb-2">
                  {categoryLabels[cat.key]}
                </h2>
                <p className="text-gray-500 text-sm mb-3 flex-1">
                  {categoryDescriptions[cat.key]}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">
                    {models.length} μοντέλα
                  </span>
                  <span className="text-sm font-semibold text-blue-600">
                    από €{minPrice}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* BreadcrumbList structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Αρχική", item: "https://www.stamp.gr" },
              { "@type": "ListItem", position: 2, name: "Σφραγίδες" },
            ],
          }),
        }}
      />
    </div>
  );
}
