"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DisclosureNote, PillarTag } from "@dtw/ui";
import { Avatar, CoverArt } from "@/components/cover-art";
import { ArticleBody } from "@/components/article/article-body";
import { ShareBar } from "@/components/article/share-bar";
import { Paywall } from "@/components/article/paywall";
import { RelatedRow } from "@/components/article/related-row";
import { ExclusiveChip } from "@/components/exclusive-chip";
import { EXCLUSIVE_DEFINITION_HREF } from "@/lib/exclusive";
import { BRIEF_CONTENT_TYPE } from "@/lib/brief";
import { isBookmarked, recordView, toggleBookmark } from "@/lib/account-actions";
import { claimViewCount } from "@/lib/article-views";
import { canOptimizeImage } from "@/lib/image-hosts";
import { focalObjectPosition, parseBoxRatio } from "@/lib/focal";
import { creditLabel } from "@/lib/credit";
import { recordArticleView } from "@/lib/view-actions";
import type { ArticleBodyState, ArticleView } from "@/lib/article-view";
import { fmtDateL, localizedPillarLabel, useLang, useT } from "@/lib/i18n";
import { PAYWALL_ENABLED } from "@/lib/paywall";
import { useShell } from "@/lib/shell";

/** Max width of the article title/header column. The hero is sized to the SAME
 *  value so its left/right edges line up with the title's at every breakpoint
 *  (both are auto-margined blocks directly inside `.container`). One constant
 *  feeds the header, the hero wrapper and the hero `sizes` below, so they can
 *  not drift apart. */
const ARTICLE_COLUMN_MAX_WIDTH = 780;

/** Plain-text header kicker (Deep Dive / Paid Partner): no chip, no hex
 *  (invariant #5, owner decision 05-11-26). `--muted` keeps ≥4.5:1. */
const headerKickerStyle: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: ".1em",
  textTransform: "uppercase",
  color: "var(--muted)",
};

/** Horizontal `.container` padding per side (globals.css `.container`: 24px,
 *  16px at <=720px). Used only to derive the hero `sizes` breakpoints. */
const CONTAINER_PAD = 24;
const CONTAINER_PAD_MOBILE = 16;

/** `sizes` for the hero `next/image` (also what the `priority` preload link
 *  carries — Next derives that from this prop, there is no hand-written
 *  preload, so one string keeps the preload and the <img> on the same srcset
 *  candidate). The box renders at the column width from
 *  ARTICLE_COLUMN_MAX_WIDTH + 2*CONTAINER_PAD (828px) up, and at the container
 *  content width (viewport minus padding) below that. */
const HERO_IMAGE_SIZES = [
  `(max-width: 720px) calc(100vw - ${2 * CONTAINER_PAD_MOBILE}px)`,
  `(max-width: ${ARTICLE_COLUMN_MAX_WIDTH + 2 * CONTAINER_PAD}px) calc(100vw - ${2 * CONTAINER_PAD}px)`,
  `${ARTICLE_COLUMN_MAX_WIDTH}px`,
].join(", ");

export interface ArticleContentProps {
  article: ArticleView;
  body: ArticleBodyState;
  related: ReadonlyArray<ArticleView>;
}

export function ArticleContent({ article, body, related }: ArticleContentProps) {
  const t = useT();
  const { lang } = useLang();
  const { articlesRead, incrementRead, user, openAuth, paywallThreshold } = useShell();
  const [saved, setSaved] = useState(false);
  // Hero photo is a 16:9 cover crop: keep the editor's focal point in view.
  // Undefined (no/50-50/invalid focal) leaves the markup unchanged.
  const heroObjectPosition = article.heroImageFocal
    ? focalObjectPosition({
        fx: article.heroImageFocal.x,
        fy: article.heroImageFocal.y,
        imgW: article.heroImageWidth,
        imgH: article.heroImageHeight,
        boxRatio: parseBoxRatio("16 / 9"),
      })
    : undefined;

  // The AM/PM brief is the free daily digest — the thing a reader is meant to
  // form a habit around. Metering it, or worse blocking it behind the sign-in
  // nudge, argues against the product it exists to advertise.
  const isBrief = article.contentType === BRIEF_CONTENT_TYPE;

  const hitPaywall =
    PAYWALL_ENABLED &&
    articlesRead >= paywallThreshold &&
    !user &&
    !article.sponsored &&
    !isBrief;

  useEffect(() => {
    if (!article.sponsored && !isBrief) incrementRead(article.id);
    // Anonymous aggregate behind the homepage "Most Read" band. Fires for
    // guests as well as signed-in readers (that is the point of it), and for
    // sponsored stories too — those are counted but never ranked, see
    // lib/most-read.ts. `claimViewCount` is the dedupe gate: at most one
    // count per article per browser per publication day.
    if (claimViewCount(article.id)) void recordArticleView(article.id);
    window.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article.id]);

  // Logged-in: persist the read (reading_history — also the future paywall
  // meter's DB-side signal, Stage C) and resolve whether this story is
  // already saved. Both server-action calls happen client-side, after
  // hydration, on purpose — the article page's RSC has `revalidate=60`, so
  // per-user state must never be read/written inside it (see Stage B's
  // ISR-safety finding). Keyed on `user?.email` (stable) rather than the
  // whole user object, to avoid a re-run loop.
  useEffect(() => {
    if (!user) {
      setSaved(false);
      return;
    }
    void recordView(article.id);
    isBookmarked(article.id)
      .then(setSaved)
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article.id, user?.email]);

  const onToggleSave = () => {
    if (!user) {
      openAuth();
      return;
    }
    setSaved((v) => !v);
    void toggleBookmark(article.id);
  };

  const pillarSlug = `/${article.pillar}`;

  return (
    <article className="container" style={{ paddingTop: 24, paddingBottom: 32 }}>
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 12,
          marginBottom: 18,
          color: "var(--muted)",
        }}
      >
        <Link href="/" className="linkish" style={{ color: "inherit" }}>OTW</Link>
        <span>›</span>
        <Link
          href={pillarSlug}
          className="linkish"
          style={{ color: article.pillarColor, fontWeight: 500, textDecoration: "none" }}
        >
          {localizedPillarLabel(article.pillar, lang)}
        </Link>
        <span>›</span>
        <span>{article.section}</span>
      </nav>

      <header style={{ maxWidth: ARTICLE_COLUMN_MAX_WIDTH, margin: "0 auto 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <PillarTag id={article.pillar} label={localizedPillarLabel(article.pillar, lang)} />
          <ExclusiveChip article={article} href={EXCLUSIVE_DEFINITION_HREF} />
          <span className="mono text-mute" style={{ fontSize: 11 }}>{article.section}</span>
          {article.deepDive && (
            <>
              <span className="mono" aria-hidden="true" style={headerKickerStyle}>·</span>
              <span className="mono" style={headerKickerStyle}>
                {t("Deep Dive", "Phân tích sâu", "Analisis mendalam")}
              </span>
            </>
          )}
          {article.sponsored && (
            <>
              <span className="mono" aria-hidden="true" style={headerKickerStyle}>·</span>
              <span className="mono" style={headerKickerStyle}>
                {t("Paid Partner", "Đối tác trả phí", "Mitra Berbayar")}
              </span>
            </>
          )}
        </div>
        <h1
          className="serif"
          style={{
            margin: "0 0 18px",
            fontSize: "clamp(28px, 7vw, 54px)",
            fontWeight: 700,
            letterSpacing: "-0.028em",
            lineHeight: 1.05,
            textWrap: "balance",
          }}
        >
          {article.title}
        </h1>
        <p className="serif text-mute" style={{ margin: "0 0 24px", fontSize: 21, lineHeight: 1.4 }}>
          {article.dek}
        </p>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            paddingTop: 18,
            borderTop: "1px solid var(--hair)",
            paddingBottom: 18,
            borderBottom: "1px solid var(--hair)",
          }}
        >
          {article.distributed ? (
            // Pressroom release: no person, so no avatar/role/city/link/"By".
            <div style={{ flex: 1, fontSize: 13 }}>
              <span className="text-mute">{t("Distributed by", "Phân phối bởi", "Didistribusikan oleh")}</span>{" "}
              <span style={{ fontWeight: 600 }}>{article.author}</span>
            </div>
          ) : (
            <>
              <Avatar name={article.author} size={44} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{article.author}</div>
                <div className="text-mute" style={{ fontSize: 11 }}>
                  {article.authorRole} · {article.authorCity}
                </div>
              </div>
            </>
          )}
          <div className="text-mute mono" style={{ fontSize: 11, textAlign: "right" }}>
            <div>{fmtDateL(article.published, lang)}</div>
            <div>
              {article.readMin} {t("min read", "phút đọc", "menit baca")}
            </div>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: ARTICLE_COLUMN_MAX_WIDTH, margin: "0 auto 8px" }}>
        {isBrief ? null : article.heroImageFullUrl ? (
          canOptimizeImage(article.heroImageFullUrl) ? (
            // The article page's LCP element. `priority` preloads it with
            // fetchpriority=high — the fix PageSpeed asked for (65.7% of LCP was
            // "resource load delay"). `next/image` with `fill` needs a
            // positioned parent that owns the box size, so the 16:9 aspect
            // ratio and the rounding live on this wrapper rather than on the
            // <img> (border-radius + overflow:hidden clips the same corners).
            // The box is sized by its width, not a height curve, so a wide
            // image is no longer cropped top/bottom. Same ratio, same crop,
            // same corners as the raw <img> below.
            // `sizes` is measured, not guessed: this box is maxWidth
            // ARTICLE_COLUMN_MAX_WIDTH (same as the title column above) inside
            // `.container` (max-width var(--maxw)=1280px, 24px side padding,
            // 16px at <=720px), so it renders at that width from
            // width + 2*24 up and at the container content width below that
            // (see HERO_IMAGE_SIZES). The width is unchanged by the aspect
            // ratio, so these measurements still hold.
            <div
              style={{
                position: "relative",
                aspectRatio: "16 / 9",
                borderRadius: 8,
                overflow: "hidden",
              }}
            >
              <Image
                src={article.heroImageFullUrl}
                alt={article.heroImageAlt ?? article.title}
                fill
                priority
                // `priority` alone does NOT emit fetchpriority on the preload
                // link in Next 15.4.11 — see the note in cover-art.tsx.
                fetchPriority="high"
                sizes={HERO_IMAGE_SIZES}
                style={heroObjectPosition ? { objectFit: "cover", objectPosition: heroObjectPosition } : { objectFit: "cover" }}
              />
            </div>
          ) : (
            // Not on an allow-listed host, so the optimizer would reject it:
            // keep today's markup, but still hint the priority.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.heroImageFullUrl}
              alt={article.heroImageAlt ?? article.title}
              fetchPriority="high"
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                objectFit: "cover",
                borderRadius: 8,
                display: "block",
                ...(heroObjectPosition ? { objectPosition: heroObjectPosition } : {}),
              }}
            />
          )
        ) : (
          <CoverArt
            pillar={article.pillar}
            seed={article.id}
            variant={0}
            // Same 16:9 box as the photo branches above: height is derived from
            // the width via aspect-ratio (CoverArt spreads `style` after `height`).
            height="auto"
            style={{ aspectRatio: "16 / 9" }}
            label={article.image?.label ?? "HERO"}
          />
        )}
        {/* Caption/credit describe the photograph shown above, so nothing under a
            brief or cover art. The caption is Media.caption ONLY — alt is
            screen-reader text and is never printed here (no fallback). The
            credit carries exactly one label; see lib/credit. */}
        {!isBrief && article.heroImageFullUrl && (article.heroImageCaption || article.heroImageCredit) && (
          <div
            className="text-mute"
            style={{
              fontSize: 11,
              marginTop: 8,
              padding: "0 4px",
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {article.heroImageCaption && (
              <span style={{ fontStyle: "italic" }}>{article.heroImageCaption}</span>
            )}
            {article.heroImageCredit && (
              <span>{creditLabel(article.heroImageCredit, t("Credit", "Nguồn ảnh", "Kredit foto"))}</span>
            )}
          </div>
        )}
      </div>

      <div style={{ marginTop: 32 }}>
        <ArticleBody body={body} />
      </div>

      {(article.sponsored || article.affiliate) && (
        <div style={{ maxWidth: 680, margin: "22px auto" }}>
          {article.sponsored && (
            <DisclosureNote
              kind="sponsored"
              label={`${t("Paid Partner", "Đối tác trả phí", "Mitra Berbayar")}${article.sponsor ? ` · ${article.sponsor}` : ""}`}
              body={
                article.sponsor
                  ? t(
                      `Produced by OTW Studio for ${article.sponsor}. The Opentechwire newsroom was not involved.`,
                      `Nội dung do OTW Studio sản xuất cho ${article.sponsor}. Toà soạn Opentechwire không tham gia.`,
                      `Diproduksi oleh OTW Studio untuk ${article.sponsor}. Ruang redaksi Opentechwire tidak terlibat.`
                    )
                  : t(
                      "Produced by OTW Studio. The Opentechwire newsroom was not involved.",
                      "Nội dung do OTW Studio sản xuất. Toà soạn Opentechwire không tham gia.",
                      "Diproduksi oleh OTW Studio. Ruang redaksi Opentechwire tidak terlibat."
                    )
              }
            />
          )}
          {article.affiliate && (
            <DisclosureNote
              kind="affiliate"
              label={t("Affiliate links", "Liên kết tiếp thị", "Tautan afiliasi")}
              body={t(
                "Some links in this story earn Opentechwire a commission. Our recommendations are made independently.",
                "Một số liên kết trong bài này mang lại hoa hồng cho Opentechwire. Các đề xuất của chúng tôi được đưa ra độc lập.",
                "Beberapa tautan dalam artikel ini menghasilkan komisi untuk Opentechwire. Rekomendasi kami dibuat secara independen."
              )}
            />
          )}
        </div>
      )}

      {!hitPaywall && <ShareBar saved={saved} onToggleSave={onToggleSave} />}

      {hitPaywall && (
        <div style={{ marginTop: 32 }}>
          <Paywall onLogin={openAuth} threshold={paywallThreshold} />
        </div>
      )}

      {!isBrief && <RelatedRow articles={related} />}

      <div
        style={{
          maxWidth: 680,
          margin: "40px auto 0",
          padding: 14,
          background: "var(--surface)",
          border: "1px solid var(--hair)",
          borderRadius: 6,
          fontSize: 12,
          color: "var(--muted)",
        }}
      >
        <strong style={{ color: "var(--ink)" }}>
          {t("Spot something wrong?", "Phát hiện sai sót?", "Menemukan kesalahan?")}
        </strong>{" "}
        {t("Email", "Email", "Email")}{" "}
        <span className="mono">info@asiapresscentre.com</span>.{" "}
        {t(
          "We log every correction publicly.",
          "Chúng tôi ghi lại mọi đính chính công khai.",
          "Kami mencatat setiap koreksi secara publik."
        )}
      </div>
    </article>
  );
}
