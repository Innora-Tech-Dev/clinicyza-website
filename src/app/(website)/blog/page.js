import Blog from "@/pages-files/Blog";

export const metadata = {
  title: "Health blog",
  description: "Doctor-reviewed articles on everyday health, skin, women's and men's health, travel and prescriptions.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage({ searchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page, 10) || 1);
  return <Blog category={typeof sp.category === "string" ? sp.category : undefined} search={typeof sp.q === "string" ? sp.q.slice(0, 100) : undefined} page={page} />;
}
