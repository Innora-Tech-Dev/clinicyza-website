import { getPost } from "@/lib/content";
import { OG_SIZE, ogCard } from "@/lib/og/ogCard";

export const alt = "Clinicyza health article";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function ArticleImage({ params }) {
  const data = await getPost((await params).slug);
  return ogCard({ eyebrow: data?.post.categoryLabel ?? "Health blog", title: data?.post.title ?? "Clinicyza health blog", footer: "clinicyza.com/blog" });
}
