import type { Metadata } from "next";
import Link from "next/link";
import { categoryLabels, categoryDescriptions, categorySlug } from "@/data/stamps";
import { getProducts } from "@/data/get-products";
import type { InvitationCategory } from "@/types/stamp";

export const metadata: Metadata = {
  title: "Προσκλητήρια Online",
  description:
    "Προσκλητήρια γάμου, βάπτισης και αρραβώνα. Μοναδικά σχέδια, ποιοτική εκτύπωση, αποστολή πανελλαδικά.",
  openGraph: {
    title: "Προσκλητήρια Online | Envelove.gr",
    description:
      "Προσκλητήρια γάμου, βάπτισης και αρραβώνα. Μοναδικά σχέδια, ποιοτική εκτύπωση, αποστολή πανελλαδικά.",
    url: "https://www.envelove.gr/prosklitria",
  },
};

const categories: { key: InvitationCategory }[] = [
  { key: "gamou" },
  { key: "vaptisis" },
  { key: "paidiko" },
  { key: "etairiki" },
];

export default async function ProsklitiriaPage() {
  const allProducts = await getProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-4 text-gray-700">Προσκλητήρια</h1>
      <p className="text-gray-500 text-lg mb-10 max-w-2xl">
        Επιλέξτε κατηγορία και βρείτε το τέλειο προσκλητήριο για την εκδήλωσή σας.
        Αποστολή πανελλαδικά.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          const models = allProducts.filter((m) => m.category === cat.key);
          const minPrice = models.length > 0 ? Math.min(...models.map((m) => m.price)) : 0;

          return (
            <Link
              key={cat.key}
              href={`/prosklitria/${categorySlug[cat.key]}`}
              className="bg-white rounded-xl border border-gray-200 hover:border-teal-300 hover:shadow-lg transition group overflow-hidden flex flex-col"
            >
              <div className="bg-teal-50 h-48 flex items-center justify-center p-4">
                <span className="text-teal-300 text-6xl">&#9825;</span>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h2 className="text-xl font-semibold text-gray-900 group-hover:text-teal-600 mb-2">
                  {categoryLabels[cat.key]}
                </h2>
                <p className="text-gray-500 text-sm mb-3 flex-1">
                  {categoryDescriptions[cat.key]}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">
                    {models.length} σχέδια
                  </span>
                  {minPrice > 0 && (
                    <span className="text-sm font-semibold text-teal-600">
                      από €{minPrice}/τεμ.
                    </span>
                  )}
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
              { "@type": "ListItem", position: 1, name: "Αρχική", item: "https://www.envelove.gr" },
              { "@type": "ListItem", position: 2, name: "Προσκλητήρια" },
            ],
          }),
        }}
      />
    </div>
  );
}
