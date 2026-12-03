/**
 * Focal-point framing for cover images (hero-person-crop P1, copied from wad-web in P3).
 *
 * Every image frame on the reader crops with `object-fit: cover`, which keeps
 * the CENTRE of the picture. A portrait shot in a 2:1 hero therefore shows the
 * torso and loses the faces. Payload stores an editor-set focal point on each
 * Media doc (`focalX` / `focalY`, percent 0-100, 50/50 = "not set"); this module
 * turns that point into an `object-position` that keeps it inside the visible
 * part of the frame, for any frame ratio.
 *
 * Why not just `object-position: fx% fy%`: P% aligns the P% point of the image
 * with the P% point of the frame, so the focal point is only guaranteed visible
 * when P is computed from the visible window, not copied from the focal value.
 *
 * Inert by construction: focal missing, invalid or exactly 50/50 → `undefined`,
 * and callers then emit NO style attribute at all (byte-identical HTML).
 */

import type { ArticleView } from "./article-view";

export interface FocalInput {
  /** Focal X in percent (0-100, Payload convention). */
  fx: number | null | undefined;
  /** Focal Y in percent (0-100, Payload convention). */
  fy: number | null | undefined;
  /** Intrinsic width of the ORIGINAL image. */
  imgW?: number | null;
  /** Intrinsic height of the ORIGINAL image. */
  imgH?: number | null;
  /** Frame width / height. */
  boxRatio?: number | null;
}

/** `CoverArt.focal` prop shape. */
export interface FocalProps {
  x: number;
  y: number;
  imgWidth?: number | null;
  imgHeight?: number | null;
}

const RATIO_EPSILON = 1e-6;

/** A focal coordinate is usable only when it is a finite percent in [0, 100]. */
export function focalPercent(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 100 ? v : null;
}

function positive(v: number | null | undefined): number | null {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;
}

/** Round to one decimal; integers print without ".0" (and never as "-0"). */
function fmt(n: number): string {
  const r = Math.round(n * 10) / 10;
  return String(r === 0 ? 0 : r);
}

/** Position (percent) on the overflowing axis that keeps `focal` in view.
 *  `visible` is the fraction of that axis the frame shows (0 < visible < 1). */
function axisPosition(focal: number, visible: number): number {
  const start = Math.min(Math.max(focal / 100 - visible / 2, 0), 1 - visible);
  return (start / (1 - visible)) * 100;
}

/**
 * CSS `object-position` value (e.g. `"50% 0%"`) that keeps the focal point in
 * the visible window of a `cover`-fitted image, or `undefined` when the frame
 * should keep the default centre crop.
 */
export function focalObjectPosition({ fx, fy, imgW, imgH, boxRatio }: FocalInput): string | undefined {
  const x = focalPercent(fx);
  const y = focalPercent(fy);
  if (x === null || y === null) return undefined;
  if (x === 50 && y === 50) return undefined;

  const w = positive(imgW);
  const h = positive(imgH);
  const b = positive(boxRatio);
  // Not enough geometry to know which axis overflows → Payload's own convention.
  if (w === null || h === null || b === null) return `${fmt(x)}% ${fmt(y)}%`;

  const a = w / h;
  let posX = 50;
  let posY = 50;
  if (Math.abs(a - b) > RATIO_EPSILON) {
    if (a > b) {
      // Image wider than the frame: overflows horizontally.
      posX = axisPosition(x, b / a);
    } else {
      // Image taller than the frame: overflows vertically.
      posY = axisPosition(y, a / b);
    }
  }

  const out = `${fmt(posX)}% ${fmt(posY)}%`;
  return out === "50% 50%" ? undefined : out;
}

/**
 * Numeric width/height of a CSS `aspect-ratio` string such as `"16 / 9"`,
 * `"16/8"` or `"16 / 8.4"`. Anything else (empty, words, zero, negative) →
 * `undefined`.
 */
export function parseBoxRatio(ratio: string | null | undefined): number | undefined {
  if (typeof ratio !== "string") return undefined;
  const m = /^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*$/.exec(ratio);
  if (!m) return undefined;
  const num = Number(m[1]);
  const den = Number(m[2]);
  if (!(num > 0) || !(den > 0)) return undefined;
  return num / den;
}

/** `CoverArt.focal` for an article's hero, or `undefined` when the view has
 *  no usable focal (missing, invalid, or no real hero). */
export function heroFocalProps(
  view: Pick<ArticleView, "heroImageFocal" | "heroImageWidth" | "heroImageHeight">,
): FocalProps | undefined {
  const focal = view.heroImageFocal;
  if (!focal) return undefined;
  return {
    x: focal.x,
    y: focal.y,
    imgWidth: view.heroImageWidth ?? null,
    imgHeight: view.heroImageHeight ?? null,
  };
}

/**
 * Spreadable `{ style }` for a raw `<img>` inside a frame of known CSS aspect
 * ratio (e.g. `"4 / 3"`), or `{}` when focal is unusable/inert, so the tag
 * then carries no `style` attribute at all.
 */
export function heroFocalImgStyle(
  view: Pick<ArticleView, "heroImageFocal" | "heroImageWidth" | "heroImageHeight">,
  ratio: string,
): { style?: { objectPosition: string } } {
  const f = heroFocalProps(view);
  if (!f) return {};
  const objectPosition = focalObjectPosition({
    fx: f.x,
    fy: f.y,
    imgW: f.imgWidth,
    imgH: f.imgHeight,
    boxRatio: parseBoxRatio(ratio),
  });
  return objectPosition ? { style: { objectPosition } } : {};
}
