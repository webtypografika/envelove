import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { stampModels, categoryLabels, categoryDescriptions, slugToCategory, categorySlug, categoryMetaTitles, categoryMetaDescriptions } from "@/data/stamps";
import { getProducts } from "@/data/get-products";
import type { StampCategory } from "@/types/stamp";

export const revalidate = 3600; // ISR: ανανέωση κάθε 1 ώρα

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
  const products = await getProducts();
  const firstModel = products.find((m) => m.category === catKey);
  const ogImage = firstModel
    ? `https://www.stamp.gr${firstModel.image}`
    : "https://www.stamp.gr/images/logo.png";

  return {
    title: categoryMetaTitles[catKey] || label,
    description: categoryMetaDescriptions[catKey] || categoryDescriptions[catKey],
    alternates: { canonical: `https://www.stamp.gr/sfragides/${slug}` },
    openGraph: {
      title: categoryMetaTitles[catKey] || `${label} | Stamp.gr`,
      description: categoryMetaDescriptions[catKey] || categoryDescriptions[catKey],
      url: `https://www.stamp.gr/sfragides/${slug}`,
      images: [{ url: ogImage, width: 800, height: 600, alt: label }],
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
        <Link href="/" className="hover:text-blue-500">
          Αρχική
        </Link>
        {" / "}
        {catKey === "signs" ? (
          <span className="text-gray-700">{categoryLabels[catKey]}</span>
        ) : (
          <>
            <Link href="/sfragides" className="hover:text-blue-500">
              Σφραγίδες
            </Link>
            {" / "}
            <span className="text-gray-700">{categoryLabels[catKey]}</span>
          </>
        )}
      </nav>

      <h1 className="text-3xl md:text-4xl font-bold mb-3 text-blue-600">
        {categoryLabels[catKey]}
      </h1>
      <p className="text-gray-500 text-lg mb-10 max-w-2xl">
        {categoryDescriptions[catKey]}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {models.map((model) => (
          <Link
            key={model.id}
            href={`/sfragides/${slug}/${model.slug}`}
            className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition group overflow-hidden flex flex-col"
          >
            <div className="relative bg-white h-56 flex items-center justify-center shrink-0">
              {model.category === "signs" ? (
                <Image
                  src="/images/stamps/sign metalic with wood.png"
                  alt={`${model.name} — Χαραγμένη επιγραφή ${model.widthMm}×${model.heightMm}mm`}
                  fill
                  className="object-contain p-4"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              ) : (
                <Image
                  src={model.image}
                  alt={`${model.name} — Σφραγίδα ${model.widthMm}×${model.heightMm}mm`}
                  fill
                  className="object-contain p-4"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              )}
            </div>

            <div className="p-6 bg-blue-50 flex-1 flex flex-col">
              <h2 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 mb-1">
                {model.name}
              </h2>
              <p className="text-gray-500 text-sm mb-3 flex-1">
                {model.description}
              </p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-400">
                  {model.category === "signs"
                    ? `${model.widthMm}×${model.heightMm} mm`
                    : `έως ${model.maxLines} γραμμές`}
                </span>
                <span className="text-lg font-bold text-blue-600">
                  από €{model.price}
                </span>
              </div>

              {/* Ink colors (not shown for signs) */}
              {model.inkColors.length > 0 && (
                <div className="flex gap-1.5 mt-3">
                  {model.inkColors.map((color) => (
                    <span
                      key={color}
                      className="w-4 h-4 rounded-full border border-gray-200"
                      style={{
                        backgroundColor:
                          color === "blue"
                            ? "#2563eb"
                            : color === "black"
                              ? "#111827"
                              : color === "red"
                                ? "#dc2626"
                                : "#16a34a",
                      }}
                      title={color}
                    />
                  ))}
                </div>
              )}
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
              { "@type": "ListItem", position: 1, name: "Αρχική", item: "https://www.stamp.gr" },
              ...(catKey !== "signs" ? [{ "@type": "ListItem", position: 2, name: "Σφραγίδες", item: "https://www.stamp.gr/sfragides" }] : []),
              { "@type": "ListItem", position: catKey !== "signs" ? 3 : 2, name: categoryLabels[catKey] },
            ],
          }),
        }}
      />
    </div>
  );
}
