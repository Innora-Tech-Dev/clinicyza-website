import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";

/**
 * POST /api/revalidate — called by clinicyza-server when admin publishes content.
 * Body: { tags: ["blog", "blog:winter-skin-care"] }   Header: X-Revalidate-Secret
 * Pages using a tag refresh on their next visit (spec: live on the website within 60 s).
 */
const ALLOWED = /^(site|doctors|blog|legal|locations|services|countries)(:[a-z0-9-]{1,90})?$/;

const sameSecret = (a = "", b = "") => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !sameSecret(request.headers.get("x-revalidate-secret") ?? "", secret)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const tags = (Array.isArray(body.tags) ? body.tags : []).filter((t) => typeof t === "string" && ALLOWED.test(t)).slice(0, 20);
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ ok: true, revalidated: tags });
}
