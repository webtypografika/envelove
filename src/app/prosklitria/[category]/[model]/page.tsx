import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { invitationModels, categoryLabels, slugToCategory, categorySlug } from "@/data/stamps";
import { getProduct, getProducts } from "@/data/get-products";
import { EditorSection } from "@/components/editor/EditorSection";

export const revalidate = 3600;

type Params = Promise<{ category: string; model: string }>;

export async function generateStaticParams() {
  return invitationModels.map((item) => ({
    category: categorySlug[item.category],
    model: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { category: slug, model: modelSlug } = await params;
  const catKey = slugToCategory[slug];
  const product = await getProduct(modelSlug, catKey);
  if (!product) return {};

  const catSlug = categorySlug[product.category] || slug;
  const url = `https://www.envelove.gr/prosklitria/${catSlug}/${product.slug}`;
  const metaTitle = `${product.name} — ${categoryLabels[product.category]} | Envelove.gr`;
  const firstSentence = product.description.split(/\.\s/)[0];
  const metaDescription = firstSentence.length > 160
    ? firstSentence.slice(0, 157) + "..."
    : firstSentence + ".";

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url,
      type: "website",
      images: product.image
        ? [{ url: `https://www.envelove.gr${product.image}`, width: 800, height: 600, alt: product.name }]
        : undefined,
    },
  };
}

const paperTypeLabels: Record<string, string> = {
  smooth: "Smooth 300gsm",
  cotton: "Cotton 300gsm",
  laid: "Laid 300gsm",
  kraft: "Kraft 280gsm",
};

export default async function ProductPage({
  params,
}: {
  params: Params;
}) {
  const { category: slug, model: modelSlug } = await params;
  const catKey = slugToCategory[slug];
  const [product, allProducts] = await Promise.all([
    getProduct(modelSlug, catKey),
    getProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const catSlug = categorySlug[product.category] || slug;
  const relatedProducts = allProducts.filter(
    (p) => p.category === product.category && p.slug !== product.slug
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-teal-500">
          Αρχική
        </Link>
        {" / "}
        <Link href="/prosklitria" className="hover:text-teal-500">
          Προσκλητήρια
        </Link>
        {" / "}
        <Link
          href={`/prosklitria/${catSlug}`}
          className="hover:text-teal-500"
        >
          {categoryLabels[product.category]}
        </Link>
        {" / "}
        <span className="text-gray-700">{product.name}</span>
      </nav>

      {/* Product layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Image */}
        <div className="bg-teal-50 rounded-xl flex items-center justify-center p-8 min-h-[400px]">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              width={500}
              height={500}
              className="object-contain max-h-[500px] w-auto"
              priority
            />
          ) : (
            <span className="text-teal-300 text-[120px]">&#9825;</span>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {product.name}
          </h1>
          <p className="text-teal-600 text-sm font-medium mb-4">
            {categoryLabels[product.category]}
          </p>
          <p className="text-gray-600 leading-relaxed mb-6">
            {product.description}
          </p>

          {/* Price */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-bold text-teal-600">
                €{product.price}
              </span>
              <span className="text-gray-500">/τεμάχιο</span>
            </div>
            <p className="text-sm text-gray-400">
              Ελάχιστη παραγγελία: {product.minQuantity} τεμάχια
            </p>
          </div>

          {/* Specs */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className="font-medium w-28">Μέγεθος:</span>
              <span>{product.size}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className="font-medium w-28">Χαρτιά:</span>
              <span>{product.paperTypes.map((p) => paperTypeLabels[p] || p).join(", ")}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className="font-medium w-28">Φάκελος:</span>
              <span>{product.includesEnvelope ? "Ασορτί φάκελος περιλαμβάνεται" : "Χωρίς φάκελο"}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Editor section */}
      <section className="mt-16 border-t border-gray-200 pt-12">
        <h2 className="text-2xl font-bold text-gray-600 mb-2">
          Σχεδιάστε την πρόσκλησή σας
        </h2>
        <p className="text-gray-500 mb-8">
          Προσθέστε κείμενο, επιλέξτε γραμματοσειρά και χρώματα. Αυτό που βλέπετε είναι αυτό που θα εκτυπωθεί.
        </p>
        <EditorSection productName={product.name} productId={product.id} unitPrice={product.price} />
      </section>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-700 mb-6">
            Δείτε επίσης
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.slice(0, 3).map((related) => (
              <Link
                key={related.id}
                href={`/prosklitria/${categorySlug[related.category]}/${related.slug}`}
                className="bg-white rounded-xl border border-gray-200 hover:border-teal-300 hover:shadow-lg transition group overflow-hidden flex flex-col"
              >
                <div className="relative bg-teal-50 h-44 flex items-center justify-center">
                  {related.image ? (
                    <Image
                      src={related.image}
                      alt={related.name}
                      fill
                      className="object-contain p-4"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <span className="text-teal-300 text-4xl">&#9825;</span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 group-hover:text-teal-600 mb-1">
                    {related.name}
                  </h3>
                  <span className="text-teal-600 font-bold">€{related.price}/τεμ.</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "Product",
              name: product.name,
              description: product.description,
              image: product.image ? `https://www.envelove.gr${product.image}` : undefined,
              offers: {
                "@type": "Offer",
                url: `https://www.envelove.gr/prosklitria/${catSlug}/${product.slug}`,
                priceCurrency: "EUR",
                price: product.price,
                availability: "https://schema.org/InStock",
                seller: {
                  "@type": "Organization",
                  name: "Envelove.gr",
                },
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Αρχική", item: "https://www.envelove.gr" },
                { "@type": "ListItem", position: 2, name: "Προσκλητήρια", item: "https://www.envelove.gr/prosklitria" },
                { "@type": "ListItem", position: 3, name: categoryLabels[product.category], item: `https://www.envelove.gr/prosklitria/${catSlug}` },
                { "@type": "ListItem", position: 4, name: product.name },
              ],
            },
          ]),
        }}
      />
    </div>
  );
}
