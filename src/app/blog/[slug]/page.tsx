import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts, getBlogPost, getAllBlogSlugs } from "@/data/blog-posts";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 86400; // ISR: ανανέωση κάθε 24 ώρες

export function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  const url = `https://www.envelove.gr/blog/${slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.modified,
      locale: "el_GR",
      images: [
        {
          url: "https://www.envelove.gr/images/logo.png",
          width: 800,
          height: 600,
          alt: post.title,
        },
      ],
    },
  };
}

function estimateReadingTime(html: string): number {
  const text = html.replace(/<[^>]*>/g, "");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const readingTime = estimateReadingTime(post.content);

  // Find prev/next posts
  const sortedPosts = [...blogPosts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const currentIndex = sortedPosts.findIndex((p) => p.slug === slug);
  const prevPost = currentIndex < sortedPosts.length - 1 ? sortedPosts[currentIndex + 1] : null;
  const nextPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Blue accent bar */}
      <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-300 rounded-full mb-8" />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-blue-600 transition">
          Αρχική
        </Link>
        <span className="text-gray-300">&rsaquo;</span>
        <Link href="/blog" className="hover:text-blue-600 transition">
          Blog
        </Link>
        <span className="text-gray-300">&rsaquo;</span>
        <span className="text-gray-600 truncate">{post.title}</span>
      </nav>

      <article>
        <header className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 leading-tight">
            {post.title}
          </h1>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-4">
            <span>
              {new Date(post.date).toLocaleDateString("el-GR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            {post.modified && (
              <span className="text-gray-400">
                — Ενημ.{" "}
                {new Date(post.modified).toLocaleDateString("el-GR", {
                  year: "numeric",
                  month: "long",
                })}
              </span>
            )}
            <span className="text-gray-300">|</span>
            <span>{post.author}</span>
            <span className="text-gray-300">|</span>
            <span className="text-blue-600 font-medium">
              {readingTime} λεπτ. ανάγνωση
            </span>
          </div>

          {/* Keyword badges */}
          {post.keywords && post.keywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.keywords.slice(0, 5).map((kw) => (
                <span
                  key={kw}
                  className="inline-block bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Article body */}
        <div
          className="prose prose-lg prose-gray max-w-none
            prose-headings:text-gray-700
            prose-p:text-gray-600 prose-p:leading-relaxed
            prose-li:text-gray-600
            prose-strong:text-blue-800
            prose-img:rounded-xl prose-img:shadow-md"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>

      {/* CTA */}
      <div className="mt-12 bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-8 text-center border border-blue-200">
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          Χρειάζεστε προσκλητήριο;
        </h3>
        <p className="text-gray-600 mb-5">
          Σχεδιάστε online και παραγγείλετε — αποστολή εντός 24 ωρών πανελλαδικά.
        </p>
        <Link
          href="/prosklitria"
          className="inline-block bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition shadow-sm"
        >
          Δείτε τα προσκλητήρια μας
        </Link>
      </div>

      {/* Structured data: BreadcrumbList + Article + FAQ */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Αρχική", item: "https://www.envelove.gr" },
                { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.envelove.gr/blog" },
                { "@type": "ListItem", position: 3, name: post.title },
              ],
            },
            {
              "@context": "https://schema.org",
              "@type": "Article",
              headline: post.title,
              description: post.description,
              datePublished: post.date,
              dateModified: post.modified || post.date,
              author: { "@type": "Person", name: post.author || "Envelove.gr" },
              publisher: {
                "@type": "Organization",
                name: "Envelove.gr",
                url: "https://www.envelove.gr",
              },
              mainEntityOfPage: `https://www.envelove.gr/blog/${slug}`,
            },
            ...(post.faq ? [{
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: post.faq.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: f.answer,
                },
              })),
            }] : []),
          ]),
        }}
      />

      {/* Prev/Next navigation */}
      <div className="mt-8 flex justify-between gap-4 text-sm">
        {prevPost ? (
          <Link
            href={`/blog/${prevPost.slug}`}
            className="flex-1 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition"
          >
            <span className="text-gray-400 text-xs">← Προηγούμενο</span>
            <p className="text-gray-700 font-medium mt-1 line-clamp-2">
              {prevPost.title}
            </p>
          </Link>
        ) : (
          <div className="flex-1" />
        )}
        {nextPost ? (
          <Link
            href={`/blog/${nextPost.slug}`}
            className="flex-1 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition text-right"
          >
            <span className="text-gray-400 text-xs">Επόμενο →</span>
            <p className="text-gray-700 font-medium mt-1 line-clamp-2">
              {nextPost.title}
            </p>
          </Link>
        ) : (
          <div className="flex-1" />
        )}
      </div>
    </div>
  );
}
