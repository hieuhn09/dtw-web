// Unit tests for focal-point framing. Run: pnpm --filter web run test:focal
// Copied from wad-web (hero-person-crop P1). Every expected string below was computed by hand in the P1 plan
// (hero-person-crop-p1-wad-web-focal_PLAN_27-11-26.md, "Bảng số ghim trong test").
import { test } from "node:test";
import assert from "node:assert/strict";
import { focalObjectPosition, heroFocalProps, parseBoxRatio } from "./focal";

const r = (ratio: string) => parseBoxRatio(ratio);

const table: ReadonlyArray<{
  row: number;
  w?: number;
  h?: number;
  ratio?: string;
  fx: number;
  fy: number;
  want: string | undefined;
}> = [
  { row: 1, w: 1600, h: 1600, ratio: "16/8", fx: 49, fy: 14, want: "50% 0%" },
  { row: 2, w: 1600, h: 1600, ratio: "16/9", fx: 49, fy: 14, want: "50% 0%" },
  { row: 3, w: 1600, h: 1600, ratio: "3/2", fx: 49, fy: 14, want: "50% 0%" },
  { row: 4, w: 1600, h: 1600, ratio: "16/10", fx: 49, fy: 14, want: "50% 0%" },
  { row: 5, w: 1600, h: 1600, ratio: "4/3", fx: 49, fy: 14, want: "50% 0%" },
  { row: 6, w: 1600, h: 1600, ratio: "1/1", fx: 49, fy: 14, want: undefined },
  { row: 7, w: 1600, h: 1600, ratio: "16/8", fx: 50, fy: 60, want: "50% 70%" },
  { row: 8, w: 1600, h: 1600, ratio: "16/8", fx: 50, fy: 90, want: "50% 100%" },
  { row: 9, w: 1600, h: 1600, ratio: "16/8", fx: 50, fy: 50, want: undefined },
  { row: 10, w: 1000, h: 1000, ratio: "16/9", fx: 50, fy: 33, want: "50% 11.1%" },
  { row: 11, w: 1000, h: 1000, ratio: "3/2", fx: 50, fy: 45, want: "50% 35%" },
  { row: 12, w: 2000, h: 1000, ratio: "1/1", fx: 75, fy: 50, want: "100% 50%" },
  { row: 13, w: 2000, h: 1000, ratio: "1/1", fx: 40, fy: 50, want: "30% 50%" },
  { row: 14, w: 2000, h: 1000, ratio: "1/1", fx: 20, fy: 50, want: "0% 50%" },
  { row: 15, w: 1600, h: 1000, ratio: "16/9", fx: 50, fy: 52, want: "50% 70%" },
  { row: 16, ratio: "16/8", fx: 49, fy: 14, want: "49% 14%" },
  { row: 17, w: 1600, h: 1600, fx: 49, fy: 14, want: "49% 14%" },
];

for (const c of table) {
  test(`row ${c.row}: ${c.w ?? "?"}x${c.h ?? "?"} in ${c.ratio ?? "(no ratio)"} focal ${c.fx},${c.fy} -> ${c.want}`, () => {
    assert.equal(
      focalObjectPosition({
        fx: c.fx,
        fy: c.fy,
        imgW: c.w,
        imgH: c.h,
        boxRatio: c.ratio ? r(c.ratio) : undefined,
      }),
      c.want,
    );
  });
}

test("row 18: invalid focal (NaN / -1 / 101 / undefined / null) -> undefined", () => {
  const bad = [Number.NaN, -1, 101, undefined, null, Number.POSITIVE_INFINITY];
  for (const v of bad) {
    for (const geom of [
      { imgW: 1600, imgH: 1600, boxRatio: 2 },
      { imgW: undefined, imgH: undefined, boxRatio: undefined },
    ]) {
      assert.equal(focalObjectPosition({ fx: v, fy: 14, ...geom }), undefined, `fx=${String(v)}`);
      assert.equal(focalObjectPosition({ fx: 49, fy: v, ...geom }), undefined, `fy=${String(v)}`);
    }
  }
});

test("50/50 is inert even without geometry", () => {
  assert.equal(focalObjectPosition({ fx: 50, fy: 50 }), undefined);
});

test("bad geometry (0 / negative / NaN) falls back to Payload focal%", () => {
  assert.equal(focalObjectPosition({ fx: 49, fy: 14, imgW: 0, imgH: 1600, boxRatio: 2 }), "49% 14%");
  assert.equal(focalObjectPosition({ fx: 49, fy: 14, imgW: 1600, imgH: -1, boxRatio: 2 }), "49% 14%");
  assert.equal(focalObjectPosition({ fx: 49, fy: 14, imgW: 1600, imgH: 1600, boxRatio: Number.NaN }), "49% 14%");
});

test("fallback rounds to one decimal and drops .0", () => {
  assert.equal(focalObjectPosition({ fx: 33.333, fy: 14.04 }), "33.3% 14%");
});

test("parseBoxRatio accepts a / b forms", () => {
  assert.equal(parseBoxRatio("16/8"), 2);
  assert.equal(parseBoxRatio("16 / 8.4"), 16 / 8.4);
  assert.equal(parseBoxRatio("1/1"), 1);
  assert.equal(parseBoxRatio("3 / 2"), 1.5);
});

test("parseBoxRatio rejects junk", () => {
  for (const v of ["", "abc", "4/0", "-1/2", "0/3", "16 / ", undefined, null]) {
    assert.equal(parseBoxRatio(v), undefined, `ratio=${String(v)}`);
  }
});

test("heroFocalProps maps the view-model, undefined when no focal", () => {
  assert.deepEqual(
    heroFocalProps({ heroImageFocal: { x: 49, y: 14 }, heroImageWidth: 1600, heroImageHeight: 1600 }),
    { x: 49, y: 14, imgWidth: 1600, imgHeight: 1600 },
  );
  assert.deepEqual(heroFocalProps({ heroImageFocal: { x: 49, y: 14 } }), {
    x: 49,
    y: 14,
    imgWidth: null,
    imgHeight: null,
  });
  assert.equal(heroFocalProps({ heroImageFocal: null, heroImageWidth: 1600, heroImageHeight: 1600 }), undefined);
  assert.equal(heroFocalProps({}), undefined);
});
