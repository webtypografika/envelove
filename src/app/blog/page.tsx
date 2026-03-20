import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts } from "@/data/blog-posts";

export const metadata: Metadata = {
  title: "Blog — Οδηγοί & Συμβουλές για Σφραγίδες",
  description:
    "Άρθρα, οδηγοί και συμβουλές για σφραγίδες εταιρειών, επαγγελματιών, ιατρών, δικηγόρων. Υποδείγματα και τιμές.",
  openGraph: {
    title: "Blog — Οδηγοί & Συμβουλές για Σφραγίδες | Stamp.gr",
    description:
      "Άρθρα, οδηγοί και συμβουλές για σφραγίδες εταιρειών, επαγγελματιών, ιατρών, δικηγόρων.",
    url: "https://www.stamp.gr/blog",
    images: [
      {
        url: "https://www.stamp.gr/images/logo.png",
        width: 800,
        height: 600,
        alt: "Stamp.gr Blog",
      },
    ],
  },
};

export default function BlogPage() {
  const sorted = [...blogPosts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-700 mb-2">Blog</h1>
      <p className="text-gray-500 mb-8">
        Οδηγοί, συμβουλές και υποδείγματα για σφραγίδες
      </p>

      <div className="space-y-6">
        {sorted.map((post) => (
          <article
            key={post.slug}
            className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition bg-white"
          >
            <Link href={`/blog/${post.slug}`} className="block group">
              <h2 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition mb-1">
                {post.title}
              </h2>
              <p className="text-sm text-gray-500 mb-2">
                {new Date(post.date).toLocaleDateString("el-GR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
                {post.modified && (
                  <span className="ml-2 text-gray-400">
                    (ενημ.{" "}
                    {new Date(post.modified).toLocaleDateString("el-GR", {
                      year: "numeric",
                      month: "short",
                    })}
                    )
                  </span>
                )}
              </p>
              <p className="text-gray-600 text-sm">{post.description}</p>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
