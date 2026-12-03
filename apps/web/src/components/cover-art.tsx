import type { CSSProperties } from "react";
import Image from "next/image";
import { canOptimizeImage } from "@/lib/image-hosts";
import { focalObjectPosition, type FocalProps } from "@/lib/focal";
import type { PillarId } from "@/lib/data";

// ============================================================================
// Editorial cover art — abstract geometric compositions per pillar.
// Ported from design/project/src/art.jsx. Deterministic from a seed (article id)
// so each story gets the same cover every render.
// ============================================================================

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h * 31) + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

type Palette = [string, string, string, string];

const ART_PALETTES: Record<PillarId | "policy", ReadonlyArray<Palette>> = {
  ai: [
    ["#1E1B4B", "#7C3AED", "#C4B5FD", "#FEF3C7"],
    ["#0F172A", "#A78BFA", "#FBBF24", "#FFFFFF"],
  ],
  startups: [
    ["#0C4A6E", "#0EA5E9", "#FED7AA", "#FFFFFF"],
    ["#082F49", "#38BDF8", "#F97316", "#FAFAF7"],
  ],
  latest: [
    ["#7C2D12", "#E04E1F", "#FDE68A", "#FFFFFF"],
    ["#431407", "#F97316", "#FCD34D", "#1F2937"],
  ],
  dev: [
    ["#052E16", "#16A34A", "#86EFAC", "#FFFFFF"],
    ["#0F172A", "#10B981", "#A7F3D0", "#F3F4F6"],
  ],
  products: [
    ["#451A03", "#D97706", "#FCD34D", "#FFFFFF"],
    ["#1F2937", "#F59E0B", "#FDE68A", "#FAFAF7"],
  ],
  policy: [
    ["#0F172A", "#475569", "#94A3B8", "#F1F5F9"],
    ["#111827", "#64748B", "#CBD5E1", "#FFFFFF"],
  ],
  // Pressroom reuses the policy palette: no new colors (invariant #7).
  pressroom: [
    ["#0F172A", "#475569", "#94A3B8", "#F1F5F9"],
    ["#111827", "#64748B", "#CBD5E1", "#FFFFFF"],
  ],
};

function pickPalette(pillar: string, seed: number): Palette {
  const list = ART_PALETTES[(pillar as PillarId) in ART_PALETTES ? (pillar as PillarId) : "policy"];
  return list[seed % list.length]!;
}

export interface CoverArtProps {
  pillar?: PillarId | string;
  seed?: string;
  label?: string;
  height?: number | string;
  /** Force a specific composition (0–5). When omitted, picks from the seed hash. */
  variant?: number;
  style?: CSSProperties;
  /** Real uploaded image URL. When set, the photo is shown instead of the
   *  generative SVG (which becomes the fallback for articles without a hero). */
  src?: string | null;
  /** Marks this as the page's LCP image: preloads it and sets
   *  `fetchpriority="high"` so the browser starts fetching immediately instead
   *  of after layout. At most ONE CoverArt per page may set this. */
  priority?: boolean;
  /** CSS `sizes` — the rendered width of this instance, measured from the call
   *  site's own CSS. Passing it is also what opts the instance into the Next
   *  image optimizer (see the `src` branch below). */
  sizes?: string;
  /** Above-the-fold card that is NOT the LCP image: skip `loading="lazy"` so it
   *  starts early, but pair it with `fetchpriority="low"` so it does not compete
   *  with the `priority` hero. Only affects the plain <img> branch. Default
   *  false; unused at every call site unless a measured above-the-fold gap
   *  requires it. */
  eager?: boolean;
  /** Editor-set focal point of the photo (see lib/focal). Only used when a real
   *  `src` is shown; missing, invalid or 50/50 leaves the markup untouched. */
  focal?: FocalProps | null;
  /** Frame width / height when the call site knows it. Unknown (the usual case:
   *  the parent decides the width) falls back to the Payload focal %. */
  boxRatio?: number | null;
}

export function CoverArt({
  pillar = "latest",
  seed = "x",
  label,
  height = 240,
  variant,
  style = {},
  src,
  priority,
  sizes,
  eager = false,
  focal,
  boxRatio,
}: CoverArtProps) {
  if (src) {
    const objectPosition = focal
      ? focalObjectPosition({
          fx: focal.x,
          fy: focal.y,
          imgW: focal.imgWidth,
          imgH: focal.imgHeight,
          boxRatio,
        })
      : undefined;
    // Optimization is OPT-IN via `sizes`, and deliberately so: CoverArt also
    // renders 110px-wide thumbnails, so a default `sizes` of `100vw` would make
    // those fetch LARGER images than the plain <img> does today. Only call sites
    // that measured their own rendered width get the optimizer. Do not
    // "helpfully" flip this default.
    if (sizes && canOptimizeImage(src)) {
      return (
        // `fill` needs this relative parent (it already was one) for its height.
        <div style={{ position: "relative", height, overflow: "hidden", ...style }}>
          <Image
            src={src}
            alt={label ?? ""}
            fill
            sizes={sizes}
            priority={priority}
            // Measured on Next 15.4.11 + React 19: `priority` alone emits the
            // <link rel="preload" as="image"> but WITHOUT fetchpriority, and the
            // failing Lighthouse check is literally "fetchpriority=high should
            // be applied to the image preload request". Passing it explicitly is
            // what puts fetchPriority="high" on both the preload link and the
            // <img>. Do not drop it on the assumption `priority` covers it.
            fetchPriority={priority ? "high" : undefined}
            style={objectPosition ? { objectFit: "cover", objectPosition } : { objectFit: "cover" }}
          />
        </div>
      );
    }
    return (
      <div style={{ position: "relative", height, overflow: "hidden", ...style }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={label ?? ""}
          // Non-priority card images are lazy: React 19 emits a
          // <link rel="preload" as="image"> for every eager <img> in the SSR
          // HTML, which made ~26 card images compete with the hero for
          // bandwidth. Lazy images get no preload. `priority` stays eager/high.
          loading={priority || eager ? undefined : "lazy"}
          decoding={priority ? undefined : "async"}
          fetchPriority={priority ? "high" : eager ? "low" : undefined}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            ...(objectPosition ? { objectPosition } : {}),
          }}
        />
      </div>
    );
  }

  const h = hashStr(String(seed));
  const v = variant != null ? variant : h % 6;
  const [c1, c2, c3, c4] = pickPalette(pillar, h);

  const w = 800;
  const hh = 480;
  let body: React.ReactNode = null;

  if (v === 0) {
    // Stacked tilted bars
    body = (
      <>
        <rect x={0} y={0} width={w} height={hh} fill={c1} />
        <g transform={`translate(${80 + (h % 60)} 60) rotate(-8)`}>
          <rect x={0} y={0} width={520} height={64} fill={c3} opacity={0.9} />
          <rect x={0} y={84} width={420} height={64} fill={c2} />
          <rect x={0} y={168} width={580} height={64} fill={c4} opacity={0.85} />
          <rect x={0} y={252} width={360} height={64} fill={c2} opacity={0.6} />
        </g>
        <circle cx={w - 100} cy={hh - 90} r={70} fill={c2} opacity={0.6} />
      </>
    );
  } else if (v === 1) {
    // Concentric circles
    body = (
      <>
        <rect x={0} y={0} width={w} height={hh} fill={c4} />
        <g transform={`translate(${w / 2} ${hh / 2})`}>
          {[220, 160, 110, 70, 40].map((r, i) => (
            <circle
              key={i}
              r={r}
              fill="none"
              stroke={i % 2 ? c2 : c1}
              strokeWidth={i === 0 ? 2 : 8}
              opacity={0.85 - i * 0.1}
            />
          ))}
          <circle r={20} fill={c2} />
        </g>
        <rect x={0} y={hh - 12} width={w} height={12} fill={c1} />
      </>
    );
  } else if (v === 2) {
    // Asymmetric grid blocks
    body = (
      <>
        <rect x={0} y={0} width={w} height={hh} fill={c4} />
        <rect x={0} y={0} width={w * 0.55} height={hh * 0.55} fill={c1} />
        <rect x={w * 0.55} y={0} width={w * 0.45} height={hh * 0.3} fill={c2} />
        <rect x={w * 0.55} y={hh * 0.3} width={w * 0.45} height={hh * 0.25} fill={c3} />
        <rect x={0} y={hh * 0.55} width={w * 0.35} height={hh * 0.45} fill={c2} opacity={0.7} />
        <rect x={w * 0.35} y={hh * 0.55} width={w * 0.65} height={hh * 0.45} fill={c3} opacity={0.55} />
        <circle cx={w * 0.35} cy={hh * 0.55} r={58} fill={c4} />
      </>
    );
  } else if (v === 3) {
    // Halftone gradient grid — round all derived floats to 2 decimals so
    // Math.hypot precision differences (Node vs browser libm) don't produce
    // diverging SVG attribute strings between SSR and hydration.
    const round2 = (n: number) => Math.round(n * 100) / 100;
    body = (
      <>
        <rect x={0} y={0} width={w} height={hh} fill={c1} />
        {Array.from({ length: 8 }).flatMap((_, r) =>
          Array.from({ length: 14 }).map((__, col) => {
            const cx = 30 + col * 55;
            const cy = 40 + r * 55;
            const dist = Math.hypot(cx - w * 0.7, cy - hh * 0.5);
            const rad = round2(Math.max(2, 22 - dist * 0.03));
            const opacity = round2(0.85 - dist * 0.001);
            return (
              <circle
                key={`${r}_${col}`}
                cx={cx}
                cy={cy}
                r={rad}
                fill={c3}
                opacity={opacity}
              />
            );
          })
        )}
        <rect x={w * 0.05} y={hh * 0.7} width={w * 0.5} height={3} fill={c2} />
      </>
    );
  } else if (v === 4) {
    // Data-viz feel.
    // Math.sin/Math.cos can return last-bit different values between Node V8
    // (SSR) and browser V8 (hydration) → SVG path attribute mismatch. Round
    // to 2 decimals so server and client produce byte-identical path strings.
    const round2 = (n: number) => Math.round(n * 100) / 100;
    const seriesA = Array.from({ length: 24 }).map(
      (_, i) => round2(30 + Math.sin(i * 0.7 + h * 0.01) * 60 + i * 8)
    );
    const seriesB = Array.from({ length: 24 }).map(
      (_, i) => round2(60 + Math.cos(i * 0.5 + h * 0.02) * 40 + i * 6)
    );
    const toPath = (s: number[]) =>
      "M " + s.map((y, i) => `${i * 32 + 30},${round2(hh - 80 - y)}`).join(" L ");
    body = (
      <>
        <rect x={0} y={0} width={w} height={hh} fill={c4} />
        <g>
          {Array.from({ length: 5 }).map((_, i) => (
            <line
              key={i}
              x1={30}
              x2={w - 30}
              y1={80 + i * 70}
              y2={80 + i * 70}
              stroke={c1}
              strokeOpacity={0.1}
            />
          ))}
        </g>
        <path d={toPath(seriesA)} fill="none" stroke={c2} strokeWidth={4} strokeLinecap="round" />
        <path
          d={toPath(seriesB)}
          fill="none"
          stroke={c1}
          strokeWidth={2.5}
          strokeDasharray="6 6"
        />
        {/* No stat badge here. This is decorative cover art selected by a seed
            hash (v = h % 6), so it renders on ANY hero-less article — search
            results, related rows, the Deep Dive card, even a product review.
            A hardcoded "+14.2% vs prev. 30d" on generative artwork reads as a
            real metric and is fabricated data wherever it lands. Keep this
            composition abstract; real numbers belong to the dashboards. */}
      </>
    );
  } else {
    // Big typographic mark
    const glyph = String(label || pillar).slice(0, 2).toUpperCase();
    body = (
      <>
        <rect x={0} y={0} width={w} height={hh} fill={c1} />
        <rect x={0} y={0} width={w * 0.18} height={hh} fill={c2} />
        <rect
          x={w * 0.18}
          y={hh * 0.7}
          width={w * 0.82}
          height={hh * 0.3}
          fill={c3}
          opacity={0.8}
        />
        <text
          x={w * 0.22}
          y={hh * 0.62}
          fill={c4}
          fontFamily="var(--font-serif)"
          fontWeight={700}
          fontSize={280}
          letterSpacing={-18}
        >
          {glyph}
        </text>
        <line
          x1={w * 0.18}
          y1={hh * 0.7}
          x2={w}
          y2={hh * 0.7}
          stroke={c4}
          strokeWidth={2}
        />
      </>
    );
  }

  return (
    <div style={{ position: "relative", height, overflow: "hidden", ...style }}>
      <svg
        viewBox={`0 0 ${w} ${hh}`}
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
        style={{ display: "block" }}
        role={label ? "img" : "presentation"}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
      >
        {body}
      </svg>
    </div>
  );
}

// ============================================================================
// Avatar – monogram on tinted background
// ============================================================================

export interface AvatarProps {
  name: string;
  size?: number;
  color?: string;
}

export function Avatar({ name, size = 36, color }: AvatarProps) {
  const initials = name.split(" ").map((s) => s[0] ?? "").slice(0, 2).join("").toUpperCase();
  const palette = ["#B0512E", "#3E6E80", "#3A4E8C", "#46735C", "#8F7238", "#475569"];
  const h = hashStr(name);
  const bg = color ?? palette[h % palette.length];
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: bg,
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "var(--font-serif)",
        fontWeight: 650,
        fontSize: size * 0.4,
        flexShrink: 0,
        letterSpacing: "-0.02em",
      }}
    >
      {initials}
    </div>
  );
}

// ============================================================================
// BrandMark – typographic sponsor lozenge
// ============================================================================

export interface BrandMarkProps {
  name: string;
  size?: number;
  monospace?: boolean;
  bg?: string;
  fg?: string;
}

export function BrandMark({
  name,
  size = 18,
  monospace = true,
  bg,
  fg,
}: BrandMarkProps) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "6px 10px",
        borderRadius: 4,
        background: bg ?? "var(--ink)",
        color: fg ?? "var(--paper)",
        fontFamily: monospace ? "var(--font-mono)" : "var(--font-serif)",
        fontSize: size * 0.65,
        fontWeight: 600,
        letterSpacing: ".02em",
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          background: fg ?? "var(--paper)",
          borderRadius: 1,
          opacity: 0.8,
        }}
      />
      {name}
    </span>
  );
}

// ============================================================================
// CityChip – typographic 2-letter city marker
// ============================================================================

const CITY_COLOR: Record<string, string> = {
  Singapore: "#B0512E",
  Seoul: "#3A4E8C",
  Jakarta: "#3E6E80",
  Hanoi: "#46735C",
  "Ho Chi Minh City": "#46735C",
  Tokyo: "#475569",
  Taipei: "#8F7238",
  Bengaluru: "#3E6E80",
  Shenzhen: "#7C2D12",
  Manila: "#8F7238",
  "Hong Kong": "#475569",
  Bangkok: "#3A4E8C",
};

export interface CityChipProps {
  city: string;
  size?: number;
}

export function CityChip({ city, size = 11 }: CityChipProps) {
  const c = CITY_COLOR[city] ?? "var(--muted)";
  return (
    <span
      className="mono"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: size,
        fontWeight: 600,
        color: "var(--ink)",
        textTransform: "uppercase",
        letterSpacing: ".08em",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          background: c,
          borderRadius: 99,
          display: "inline-block",
        }}
      />
      {city}
    </span>
  );
}
