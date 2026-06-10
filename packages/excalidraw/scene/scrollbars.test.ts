import {
  isOverScrollBars,
  SCROLLBAR_WIDTH,
  SCROLLBAR_MARGIN,
} from "./scrollbars";

import type { ScrollBars } from "./types";

describe("isOverScrollBars", () => {
  const makeScrollBars = (
    h: { x: number; y: number; width: number; height: number } | null,
    v: { x: number; y: number; width: number; height: number } | null,
  ): ScrollBars => ({
    horizontal: h ? { ...h, deltaMultiplier: 1 } : null,
    vertical: v ? { ...v, deltaMultiplier: 1 } : null,
  });

  it("returns all false when both scrollbars are null", () => {
    const result = isOverScrollBars(
      { horizontal: null, vertical: null },
      50,
      50,
    );
    expect(result).toEqual({
      isOverEither: false,
      isOverHorizontal: false,
      isOverVertical: false,
    });
  });

  it("detects hover over horizontal scrollbar", () => {
    const scrollBars = makeScrollBars(
      { x: 10, y: 90, width: 100, height: SCROLLBAR_WIDTH },
      null,
    );
    // Inside horizontal bar
    const result = isOverScrollBars(scrollBars, 50, 93);
    expect(result.isOverHorizontal).toBe(true);
    expect(result.isOverVertical).toBe(false);
    expect(result.isOverEither).toBe(true);
  });

  it("detects hover over vertical scrollbar", () => {
    const scrollBars = makeScrollBars(null, {
      x: 90,
      y: 10,
      width: SCROLLBAR_WIDTH,
      height: 100,
    });
    const result = isOverScrollBars(scrollBars, 93, 50);
    expect(result.isOverHorizontal).toBe(false);
    expect(result.isOverVertical).toBe(true);
    expect(result.isOverEither).toBe(true);
  });

  it("returns false when cursor is outside scrollbar bounds", () => {
    const scrollBars = makeScrollBars(
      { x: 10, y: 90, width: 100, height: SCROLLBAR_WIDTH },
      { x: 90, y: 10, width: SCROLLBAR_WIDTH, height: 100 },
    );
    // Outside both scrollbars
    const result = isOverScrollBars(scrollBars, 50, 50);
    expect(result.isOverHorizontal).toBe(false);
    expect(result.isOverVertical).toBe(false);
    expect(result.isOverEither).toBe(false);
  });

  it("detects exact edge of scrollbar", () => {
    const scrollBars = makeScrollBars(
      { x: 10, y: 90, width: 100, height: 6 },
      null,
    );
    // Exactly at top-left corner
    const result = isOverScrollBars(scrollBars, 10, 90);
    expect(result.isOverHorizontal).toBe(true);
    expect(result.isOverEither).toBe(true);

    // Exactly at bottom-right corner
    const result2 = isOverScrollBars(scrollBars, 110, 96);
    expect(result2.isOverHorizontal).toBe(true);
  });

  it("returns false just outside the scrollbar boundary", () => {
    const scrollBars = makeScrollBars(
      { x: 10, y: 90, width: 100, height: 6 },
      null,
    );
    // One pixel outside right edge
    const result = isOverScrollBars(scrollBars, 111, 93);
    expect(result.isOverHorizontal).toBe(false);

    // One pixel above top edge
    const result2 = isOverScrollBars(scrollBars, 50, 89);
    expect(result2.isOverHorizontal).toBe(false);
  });
});

describe("scrollbar constants", () => {
  it("SCROLLBAR_MARGIN is a positive number", () => {
    expect(SCROLLBAR_MARGIN).toBeGreaterThan(0);
  });

  it("SCROLLBAR_WIDTH is a positive number", () => {
    expect(SCROLLBAR_WIDTH).toBeGreaterThan(0);
  });
});
