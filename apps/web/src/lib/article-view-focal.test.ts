// toArticleView -> hero focal mapping. Run: pnpm --filter web run test:focal
// Mirrors wad-web's test (hero-person-crop P3). dtw-web has no body-image
// fallback for the hero, so "no real hero" means no populated hero with a URL.
import { test } from "node:test";
import assert from "node:assert/strict";
import { toArticleView } from "./article-view";
import type { Article } from "../payload/payload-types";

const media = (extra: Record<string, unknown> = {}) => ({
  id: 26070,
  url: "https://cms.example/api/media/file/two-visions.jpg",
  alt: "Two Visions",
  width: 1600,
  height: 1600,
  ...extra,
});

const article = (fields: Record<string, unknown>): Article =>
  ({ id: 1, slug: "two-visions", title: "Two Visions", ...fields }) as unknown as Article;

test("(i) hero with focal 49/14 + size -> focal and original size", () => {
  const v = toArticleView(article({ heroImage: media({ focalX: 49, focalY: 14 }) }));
  assert.deepEqual(v.heroImageFocal, { x: 49, y: 14 });
  assert.equal(v.heroImageWidth, 1600);
  assert.equal(v.heroImageHeight, 1600);
});

test("(ii) hero without focalX/focalY -> focal null (size still known)", () => {
  const v = toArticleView(article({ heroImage: media() }));
  assert.equal(v.heroImageFocal, null);
  assert.equal(v.heroImageWidth, 1600);
  assert.equal(v.heroImageHeight, 1600);
});

test("(iii) 50/50 is kept as-is (the pure function decides it is inert)", () => {
  const v = toArticleView(article({ heroImage: media({ focalX: 50, focalY: 50 }) }));
  assert.deepEqual(v.heroImageFocal, { x: 50, y: 50 });
});

test("(iv) unpopulated hero id -> all three null", () => {
  const v = toArticleView(article({ heroImage: 26070 }));
  assert.equal(v.heroImageUrl, null);
  assert.equal(v.heroImageFocal, null);
  assert.equal(v.heroImageWidth, null);
  assert.equal(v.heroImageHeight, null);
});

test("(iv-b) populated hero without any URL -> all three null even with focal", () => {
  const v = toArticleView(article({ heroImage: media({ url: null, focalX: 49, focalY: 14 }) }));
  assert.equal(v.heroImageUrl, null);
  assert.equal(v.heroImageFocal, null);
  assert.equal(v.heroImageWidth, null);
});

test("(v) bad focal values -> null, never throws", () => {
  for (const bad of ["abc", Number.NaN, -5, 120, null, Number.POSITIVE_INFINITY]) {
    const vx = toArticleView(article({ heroImage: media({ focalX: bad, focalY: 14 }) }));
    assert.equal(vx.heroImageFocal, null, `focalX=${String(bad)}`);
    const vy = toArticleView(article({ heroImage: media({ focalX: 49, focalY: bad }) }));
    assert.equal(vy.heroImageFocal, null, `focalY=${String(bad)}`);
  }
});

test("(v-b) bad intrinsic size -> null size, focal kept", () => {
  const v = toArticleView(article({ heroImage: media({ focalX: 49, focalY: 14, width: 0, height: "x" }) }));
  assert.deepEqual(v.heroImageFocal, { x: 49, y: 14 });
  assert.equal(v.heroImageWidth, null);
  assert.equal(v.heroImageHeight, null);
});

test("(vi) no hero -> null", () => {
  const v = toArticleView(article({ heroImage: null }));
  assert.equal(v.heroImageUrl, null);
  assert.equal(v.heroImageFocal, null);
  assert.equal(v.heroImageWidth, null);
  assert.equal(v.heroImageHeight, null);
});
