import type { Metadata } from "next";
import type { ReactNode } from "react";
import { buildMetadata } from "@/lib/metadata";

// Kept in sync with LegalSlug in page.tsx (which is "use client" and so
// cannot export route segment config itself — that's why the static story
// for this segment lives in this pass-through layout).
const SLUGS = ["privacy", "terms", "cookies", "gdpr"] as const;

// The slug list is finite and code-defined, so all four policy pages
// prerender at build. Without generateStaticParams somewhere in the segment,
// Next 15 renders these fully dynamically per request (no-store headers) —
// wasteful for pages whose trilingual copy is hardcoded client-side.
export function generateStaticParams(): Array<{ slug: string }> {
  return SLUGS.map((slug) => ({ slug }));
}

const META: Record<(typeof SLUGS)[number], { title: string; description: string }> = {
  privacy: {
    title: "Privacy Policy",
    description:
      "How Opentechwire, published by Asia Press Centre Pte. Ltd., collects, uses, shares and protects your personal data, and how to exercise your rights.",
  },
  terms: {
    title: "Terms of Use",
    description: "The terms that govern your use of Opentechwire and its account features.",
  },
  cookies: {
    title: "Cookie Policy",
    description: "The cookies and browser storage Opentechwire uses, what each one does and how long it lasts.",
  },
  gdpr: {
    title: "GDPR & PDPA",
    description:
      "How Opentechwire handles personal data under Singapore's PDPA and, for readers in the EU and UK, the GDPR.",
  },
};

// page.tsx is a client component, so per-slug metadata lives here.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = META[slug as (typeof SLUGS)[number]];
  if (!meta) return {};
  return buildMetadata({ ...meta, canonicalPath: `/legal/${slug}` });
}

export default function LegalLayout({ children }: { children: ReactNode }) {
  return children;
}
