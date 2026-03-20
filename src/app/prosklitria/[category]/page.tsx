import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryLabels, categoryDescriptions, slugToCategory, categorySlug, categoryMetaTitles, categoryMetaDescriptions } from "@/data/stamps";
import { getProducts } from "@/data/get-products";

export const revalidate = 3600;

const validSlugs = Object.values(categorySlug);

type Params = Promise<{ category: string }>;

export async function generateStaticParams() {
  return validSlugs.map((slug) => ({ category: slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const catKey = slugToCategory[slug];
  if (!catKey) return {};

  const label = categoryLabels[catKey];

  return {
    title: categoryMetaTitles[catKey] || label,
    description: categoryMetaDescriptions[catKey] || categoryDescriptions[catKey],
    alternates: { canonical: `https://www.envelove.gr/prosklitria/${slug}` },
    openGraph: {
      title: categoryMetaTitles[catKey] || `${label} | Envelove.gr`,
      description: categoryMetaDescriptions[catKey] || categoryDescriptions[catKey],
      url: `https://www.envelove.gr/prosklitria/${slug}`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Params;
}) {
  const { category: slug } = await params;
  const catKey = slugToCategory[slug];

  if (!catKey) {
    notFound();
  }

  const allProducts = await getProducts();
  const models = allProducts.filter((m) => m.category === catKey);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-rose-500">
          Αρχική
        </Link>
        {" / "}
        <Link href="/prosklitria" className="hover:text-rose-500">
          Προσκλητήρια
        </Link>
        {" / "}
        <span className="text-gray-700">{categoryLabels[catKey]}</span>
      </nav>

      <h1 className="text-3xl md:text-4xl font-bold mb-3 text-rose-600">
        {categoryLabels[catKey]}
      </h1>
      <p className="text-gray-500 text-lg mb-10 max-w-2xl">
        {categoryDescriptions[catKey]}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {models.map((model) => (
          <Link
            key={model.id}
            href={`/prosklitria/${slug}/${model.slug}`}
            className="bg-white rounded-xl border border-gray-200 hover:border-rose-300 hover:shadow-lg transition group overflow-hidden flex flex-col"
          >
            <div className="relative bg-rose-50 h-56 flex items-center justify-center shrink-0">
              {model.image ? (
                <Image
                  src={model.image}
                  alt={model.name}
                  fill
                  className="object-contain p-4"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              ) : (
                <span className="text-rose-300 text-6xl">&#9825;</span>
              )}
            </div>

            <div className="p-6 flex-1 flex flex-col">
              <h2 className="text-lg font-semibold text-gray-900 group-hover:text-rose-600 mb-1">
                {model.name}
              </h2>
              <p className="text-gray-500 text-sm mb-3 flex-1 line-clamp-3">
                {model.description}
              </p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-400">
                  {model.size} — min. {model.minQuantity} τεμ.
                </span>
                <span className="text-lg font-bold text-rose-600">
                  €{model.price}/τεμ.
                </span>
              </div>
            </div>
          </Link>
        ))}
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
              { "@type": "ListItem", position: 2, name: "Προσκλητήρια", item: "https://www.envelove.gr/prosklitria" },
              { "@type": "ListItem", position: 3, name: categoryLabels[catKey] },
            ],
          }),
        }}
      />
    </div>
  );
}
