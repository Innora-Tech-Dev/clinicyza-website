"use client";

import { useRouter } from "next/navigation";
import SearchField from "@/ui-components/inputs/SearchField";
import { ROUTES } from "@/constants/constants";

/** Search box for the blog — submits as ?q= so results are shareable. */
export default function BlogSearch({ defaultValue, category }) {
  const router = useRouter();
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new FormData(e.currentTarget).get("q")?.toString().trim();
        const qs = new URLSearchParams();
        if (category) qs.set("category", category);
        if (q) qs.set("q", q);
        router.push(qs.size ? `${ROUTES.blog}?${qs}` : ROUTES.blog);
      }}
    >
      <SearchField id="blog-search" name="q" defaultValue={defaultValue} aria-label="Search articles" placeholder="Search articles" />
    </form>
  );
}
