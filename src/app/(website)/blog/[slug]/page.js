import { notFound } from "next/navigation";
import BlogPost from "@/pages-files/BlogPost";
import { getPost, getSitemapData } from "@/lib/content";

export async function generateStaticParams() {
  const data = await getSitemapData();
  return (data?.posts ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const data = await getPost((await params).slug);
  if (!data) return { title: "Article not found" };
  const { post } = data;
  return {
    title: post.seo.metaTitle,
    description: post.seo.metaDescription,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.seo.metaTitle,
      description: post.seo.metaDescription,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: post.author?.name ? [post.author.name] : undefined,
      ...(post.coverUrl && { images: [{ url: post.coverUrl, alt: post.coverAlt }] }),
    },
  };
}

export default async function BlogPostPage({ params }) {
  const data = await getPost((await params).slug);
  if (!data) notFound();
  return <BlogPost post={data.post} related={data.related} />;
}
