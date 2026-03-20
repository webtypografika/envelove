import Image from "next/image";
import Link from "next/link";
import { categorySlug } from "@/data/stamps";
import type { StampModel } from "@/types/stamp";

// Popular models to fill in when a category has too few siblings
const POPULAR_IDS = ["printy-4912", "printy-4642", "mobile-9411", "printy-4923"];

interface RelatedProductsProps {
  currentSlug: string;
  category: string;
  allProducts: StampModel[];
}

export function RelatedProducts({ currentSlug, category, allProducts }: RelatedProductsProps) {
  // Same-category siblings (exclude current)
  let related = allProducts.filter(
    (p) => p.category === category && p.slug !== currentSlug
  );

  // If fewer than 3 siblings, pad with popular models from other categories
  if (related.length < 3) {
    const filler = allProducts.filter(
      (p) =>
        p.slug !== currentSlug &&
        p.category !== category &&
        POPULAR_IDS.includes(p.id)
    );
    related = [...related, ...filler];
  }

  // Cap at 4
  related = related.slice(0, 4);

  if (related.length === 0) return null;

  return (
    <section className="mt-14 max-w-5xl mx-auto">
      <h3 className="text-2xl font-bold text-gray-800 mb-6">Δείτε επίσης</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {related.map((model) => {
          const slug = categorySlug[model.category as keyof typeof categorySlug] || model.category;
          return (
            <Link
              key={model.id}
              href={`/sfragides/${slug}/${model.slug}`}
              className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition group overflow-hidden flex flex-col"
            >
              <div className="relative bg-white h-44 flex items-center justify-center shrink-0">
                {model.category === "signs" ? (
                  <Image
                    src="/images/stamps/sign metalic with wood.png"
                    alt={model.name}
                    fill
                    className="object-contain p-4"
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
                  />
                ) : (
                  <Image
                    src={model.image}
                    alt={model.name}
                    fill
                    className="object-contain p-4"
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
                  />
                )}
              </div>

              <div className="p-4 bg-blue-50 flex-1 flex flex-col">
                <h4 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 mb-1">
                  {model.name}
                </h4>
                <span className="text-xs text-gray-400 mb-2">
                  {model.category === "signs"
                    ? `${model.widthMm}×${model.heightMm} mm`
                    : model.shape === "round"
                      ? `Ø${model.widthMm}mm — έως ${model.maxLines} γρ.`
                      : `${model.widthMm}×${model.heightMm}mm — έως ${model.maxLines} γρ.`}
                </span>
                <span className="text-base font-bold text-blue-600 mt-auto">
                  από €{model.price}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
