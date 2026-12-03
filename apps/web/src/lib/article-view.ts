/**
 * Adapter from Payload's Article shape to the view-model the reader UI was
 * originally written against. Lets bands keep their existing prop types
 * (pillar/author as strings) without each one knowing about relationship
 * expansion.
 *
 * Server pages call `toArticleView()` after fetching from Payload; client
 * components receive the flat shape and stay unchanged.
 */

import { stripCreditLabel } from "./credit";
import { focalPercent } from "./focal";
import type { PillarId } from "./data";
import { DISTRIBUTED_AUTHOR, isDistributedPillar, toPillarId } from "./single-home-pillars";
import type { Article } from "../payload/payload-types";

/** Lexical editor state for an article body. Passed only to the article detail
 *  page — deliberately NOT part of ArticleView so list/related views stay lean
 *  and don't serialise every body into the page payload. */
export type ArticleBodyState = Article["body"];

/**
 * A pillar's display label, tolerating both shapes it arrives in.
 *
 * The local Payload models `title` as a group of {en,vi,id}; the Central CMS
 * declares it as a plain localized text field and serves it already resolved to a
 * string. Both reach the reader, and which one you get depends on WHERE the pillar
 * came from rather than on CMS_SOURCE: `getPillars`/`getNavPillars` run it through
 * the client's own parser and always hand back the object, but a pillar populated
 * inside an article (depth 1 on /api/public/articles) arrives raw — a string.
 *
 * Reading `.title.en` on the string form yields undefined and silently degrades the
 * label to the slug: "ai" where the page used to say "AI". No error, no empty page,
 * just quietly worse copy on every card, RSS category and JSON-LD section.
 */
export function pillarLabel(
  pillar: { title?: unknown; slug?: string | null; heading?: string | null } | null | undefined,
  fallback = "Latest",
): string {
  if (!pillar) return fallback;
  const t = pillar.title;
  if (typeof t === "string" && t) return t;
  const en = (t as { en?: string } | null | undefined)?.en;
  return en || pillar.slug || fallback;
}

export interface ArticleView {
  id: string;
  slug: string;
  pillar: PillarId;
  pillarColor: string;
  pillarLabel: string;
  author: string;
  authorCity: string;
  authorRole: string;
  coAuthors: ReadonlyArray<string>;
  /** True for single-home (Pressroom) items: distributed releases bylined
   *  "Distributed by Opentechwire", never a staff byline. Author fields then
   *  carry no person (author = "Opentechwire", no role/city/co-authors). */
  distributed: boolean;
  title: string;
  dek: string;
  section: string;
  readMin: number;
  published: string; // ISO
  /** "daily-brief" marks the machine-composed AM/PM digest; everything else is "article". */
  contentType: "article" | "daily-brief";
  sponsored: boolean;
  sponsor?: string;
  aiAssisted: boolean;
  deepDive: boolean;
  /** Editor-set cross-pillar "Exclusive" flag (Central field `exclusive`). */
  exclusive: boolean;
  affiliate: boolean;
  image?: { label: string };
  /** Uploaded hero image URL (R2-backed), or null to fall back to cover art. */
  /** Hero image at CARD width (800px derivative) — the right size for cards,
   *  rails, rows and related strips. Null to fall back to cover art. */
  heroImageUrl: string | null;
  /** Hero image at FULL width (1600px derivative) — only for the article page's
   *  own hero, og:image and JSON-LD, and the few full-bleed lead images on home
   *  and pillar fronts. Everything else must use `heroImageUrl`. */
  heroImageFullUrl: string | null;
  /** Editor-set focal point of the hero Media (percent 0-100), or null when
   *  missing/invalid or the article has no real hero. 50/50 is kept; the pure
   *  `focalObjectPosition` treats it as inert. */
  heroImageFocal?: { x: number; y: number } | null;
  /** Intrinsic size of the ORIGINAL hero Media (derivatives keep its aspect
   *  ratio), for focal framing. Null when there is no real hero. */
  heroImageWidth?: number | null;
  heroImageHeight?: number | null;
  heroImageAlt: string | null;
  /** Editor-written visible caption (Media.caption). Distinct from
   *  `heroImageAlt`, which is screen-reader text and must never be printed as
   *  the caption — no fallback chain; blank means no caption. */
  heroImageCaption: string | null;
  /** Photographer / source credit for the hero image, shown beneath it. Stored
   *  with any editor-typed generic label ("Photo:") stripped — see lib/credit. */
  heroImageCredit: string | null;
}

/**
 * Central's Media derivatives (Media.ts `imageSizes`): thumbnail 400, card 800,
 * hero 1600. Optional at every level — media adopted by the legacy import can
 * be missing an entry, so every read must fall back to the original.
 */
type MediaSizes = Partial<
  Record<"thumbnail" | "card" | "hero", { url?: string | null; filesize?: number | null } | null>
>;

/**
 * First derivative in `order` that actually has a URL, else the original.
 *
 * Serving the ORIGINAL everywhere was costing real money: measured on the live
 * brief-asia home page, six hero JPEGs came to 613 KB (27–167 KB each) —
 * full-resolution files rendered into 300px-wide cards. Every one of those bytes
 * leaves a Vercel function (Central serves media through Payload's route), so it
 * is billed as origin transfer on the way out and data transfer again on the way
 * to the reader.
 */
function mediaSizeUrl(
  media: { url?: string | null; filesize?: number | null; sizes?: MediaSizes } | null,
  order: ReadonlyArray<"thumbnail" | "card" | "hero">
): string | null {
  if (!media) return null;
  const originalBytes = typeof media.filesize === "number" ? media.filesize : null;
  for (const name of order) {
    const size = media.sizes?.[name];
    if (!size?.url) continue;
    // A derivative is only worth serving when it is actually SMALLER. Payload
    // re-encodes rather than copies, so a small well-compressed upload can come
    // back bigger (measured: 27,388 B original -> 32,759 B card), and `hero`
    // upscales anything narrower than 1600px (167,018 B -> 183,242 B). Without
    // this check the change made pages heavier, not lighter.
    if (originalBytes !== null && typeof size.filesize === "number" && size.filesize >= originalBytes) {
      continue;
    }
    return size.url;
  }
  return media.url ?? null;
}

function pickRelationship<T extends { id: string | number }>(
  v: (string | number | T) | null | undefined
): T | null {
  if (v == null) return null;
  if (typeof v === "object") return v;
  return null;
}

function pickRelationshipArray<T extends { id: string | number }>(
  v: ReadonlyArray<string | number | T> | null | undefined
): ReadonlyArray<T> {
  if (!v) return [];
  return v.filter((x): x is T => typeof x === "object");
}

// `exclusive` is served by Central but absent from the generated (do-not-edit)
// payload-types.ts, so the parameter type is widened locally.
export function toArticleView(a: Article & { exclusive?: boolean | null }): ArticleView {
  const pillar = pickRelationship<{
    id: string | number;
    slug: string;
    color: string;
    title?: { en: string; vi?: string | null; id?: string | null } | null;
  }>(a.pillar);
  const author = pickRelationship<{
    id: string | number;
    name: string;
    role: string;
    city: string;
  }>(a.author);
  const coAuthors = pickRelationshipArray<{ id: string | number; name: string }>(
    a.coAuthors
  );
  const hero = pickRelationship<{
    id: string | number;
    url?: string | null;
    alt?: string | null;
    caption?: string | null;
    credit?: string | null;
    filesize?: number | null;
    sizes?: MediaSizes;
    focalX?: unknown;
    focalY?: unknown;
    width?: unknown;
    height?: unknown;
  }>(a.heroImage);
  const heroImageUrl = mediaSizeUrl(hero, ["card", "hero"]);
  // Focal framing only applies to a real, rendered hero.
  const realHero = heroImageUrl ? hero : null;
  const focalX = focalPercent(realHero?.focalX);
  const focalY = focalPercent(realHero?.focalY);
  const intrinsic = (v: unknown): number | null =>
    typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;

  // Pressroom items are distributed releases: never show a staff byline,
  // whichever author the editor picked in the CMS.
  const distributed = isDistributedPillar(pillar?.slug);

  return {
    id: String(a.id),
    slug: a.slug,
    pillar: toPillarId(pillar?.slug),
    pillarColor: pillar?.color ?? "var(--latest)",
    pillarLabel: pillarLabel(pillar),
    author: distributed ? DISTRIBUTED_AUTHOR : (author?.name ?? "Staff"),
    authorCity: distributed ? "" : (author?.city ?? ""),
    authorRole: distributed ? "" : (author?.role ?? ""),
    coAuthors: distributed ? [] : coAuthors.map((c) => c.name),
    distributed,
    title: a.title,
    dek: a.dek,
    section: a.section ?? "",
    readMin: a.readMin,
    published: a.publishedAt,
    // Rows written before the field existed read as undefined; treat the absence
    // as an ordinary article, which is what every one of them is.
    contentType: a.contentType === "daily-brief" ? "daily-brief" : "article",
    sponsored: Boolean(a.sponsored),
    sponsor: a.sponsor ?? undefined,
    aiAssisted: Boolean(a.aiAssisted),
    deepDive: Boolean(a.deepDive),
    exclusive: Boolean(a.exclusive),
    affiliate: Boolean(a.affiliate),
    image: a.imageLabel ? { label: a.imageLabel } : undefined,
    heroImageUrl,
    heroImageFullUrl: mediaSizeUrl(hero, ["hero"]),
    heroImageFocal: focalX !== null && focalY !== null ? { x: focalX, y: focalY } : null,
    heroImageWidth: realHero ? intrinsic(realHero.width) : null,
    heroImageHeight: realHero ? intrinsic(realHero.height) : null,
    heroImageAlt: hero?.alt ?? null,
    heroImageCaption: typeof hero?.caption === "string" ? hero.caption.trim() || null : null,
    heroImageCredit: (hero?.credit ? stripCreditLabel(hero.credit) : "") || null,
  };
}
