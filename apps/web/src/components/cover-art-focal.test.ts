// CoverArt focal rendering (server markup). Run: pnpm --filter web run test:focal
import { test } from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// tsx compiles .tsx with the classic JSX runtime here (tsconfig `jsx: preserve`
// is meant for Next), so the component module expects a global `React`.
Object.assign(globalThis, { React });
const { CoverArt } = await import("./cover-art");
const { createElement } = React;

type Props = Parameters<typeof CoverArt>[0];

const render = (props: Partial<Props>) =>
  renderToStaticMarkup(createElement(CoverArt, { src: "/two-visions.jpg", label: "Two Visions", height: 200, ...props }));

const imgTag = (html: string) => {
  const m = /<img [^>]*>/.exec(html);
  assert.ok(m, `no <img> in ${html}`);
  return m[0];
};

const square = { x: 49, y: 14, imgWidth: 1600, imgHeight: 1600 };

test("should omit object-position when focal is missing or 50/50", () => {
  const plain = render({});
  assert.doesNotMatch(imgTag(plain), /object-position/);
  assert.equal(render({ focal: undefined }), plain);
  assert.equal(render({ focal: null }), plain);
  assert.equal(render({ focal: { x: 50, y: 50, imgWidth: 1600, imgHeight: 1600 } }), plain);
});

test("unknown box ratio -> Payload focal% fallback on the plain <img>", () => {
  assert.match(imgTag(render({ focal: square })), /object-position:49% 14%/);
});

test("known box ratio (16 / 8) -> full formula 50% 0%", () => {
  assert.match(imgTag(render({ focal: square, boxRatio: 2 })), /object-position:50% 0%/);
});

test("known 1:1 box with square image -> inert, byte-identical", () => {
  assert.equal(render({ focal: square, boxRatio: 1 }), render({}));
});

// The optimizer branch (<Image fill>) cannot render here: next/image does not
// resolve as a component under tsx's ESM loader. It receives the same
// `objectPosition` value as the plain <img> (see cover-art.tsx); typecheck
// covers the wiring.

test("no src -> SVG art, focal ignored", () => {
  const html = render({ src: null, focal: square });
  assert.doesNotMatch(html, /<img/);
  assert.equal(html, render({ src: null }));
});
