import {
  getSnapDistance,
  areRoughlyEqual,
  isActiveToolNonLinearSnappable,
  SnapCache,
} from "./snapping";

describe("getSnapDistance", () => {
  it("returns larger snap distance when zoomed out", () => {
    const d1 = getSnapDistance(1);
    const d2 = getSnapDistance(0.5);
    expect(d2).toBeGreaterThan(d1);
  });

  it("returns smaller snap distance when zoomed in", () => {
    const d1 = getSnapDistance(1);
    const d2 = getSnapDistance(2);
    expect(d2).toBeLessThan(d1);
  });

  it("returns 8 at zoom 1", () => {
    expect(getSnapDistance(1)).toBe(8);
  });

  it("returns 4 at zoom 2", () => {
    expect(getSnapDistance(2)).toBe(4);
  });

  it("returns 16 at zoom 0.5", () => {
    expect(getSnapDistance(0.5)).toBe(16);
  });
});

describe("areRoughlyEqual", () => {
  it("returns true for exactly equal numbers", () => {
    expect(areRoughlyEqual(1, 1)).toBe(true);
    expect(areRoughlyEqual(0, 0)).toBe(true);
  });

  it("returns true for numbers within default precision (0.01)", () => {
    expect(areRoughlyEqual(1, 1.005)).toBe(true);
    expect(areRoughlyEqual(1, 0.995)).toBe(true);
  });

  it("returns false for numbers outside default precision", () => {
    expect(areRoughlyEqual(1, 1.02)).toBe(false);
    expect(areRoughlyEqual(1, 0.98)).toBe(false);
  });

  it("respects custom precision", () => {
    expect(areRoughlyEqual(1, 1.5, 1)).toBe(true);
    expect(areRoughlyEqual(1, 2.5, 1)).toBe(false);
  });

  it("works with negative numbers", () => {
    expect(areRoughlyEqual(-1, -1.005)).toBe(true);
    expect(areRoughlyEqual(-1, -1.02)).toBe(false);
  });

  it("handles zero precision (exact equality)", () => {
    expect(areRoughlyEqual(1, 1, 0)).toBe(true);
    expect(areRoughlyEqual(1, 1.001, 0)).toBe(false);
  });
});

describe("isActiveToolNonLinearSnappable", () => {
  it("returns true for rectangle tool", () => {
    expect(isActiveToolNonLinearSnappable("rectangle")).toBe(true);
  });

  it("returns true for ellipse tool", () => {
    expect(isActiveToolNonLinearSnappable("ellipse")).toBe(true);
  });

  it("returns true for diamond tool", () => {
    expect(isActiveToolNonLinearSnappable("diamond")).toBe(true);
  });

  it("returns true for frame tool", () => {
    expect(isActiveToolNonLinearSnappable("frame")).toBe(true);
  });

  it("returns true for magicframe tool", () => {
    expect(isActiveToolNonLinearSnappable("magicframe")).toBe(true);
  });

  it("returns true for image tool", () => {
    expect(isActiveToolNonLinearSnappable("image")).toBe(true);
  });

  it("returns true for text tool", () => {
    expect(isActiveToolNonLinearSnappable("text")).toBe(true);
  });

  it("returns false for arrow tool", () => {
    expect(isActiveToolNonLinearSnappable("arrow")).toBe(false);
  });

  it("returns false for line tool", () => {
    expect(isActiveToolNonLinearSnappable("line")).toBe(false);
  });

  it("returns false for freedraw tool", () => {
    expect(isActiveToolNonLinearSnappable("freedraw")).toBe(false);
  });

  it("returns false for selection tool", () => {
    expect(isActiveToolNonLinearSnappable("selection")).toBe(false);
  });

  it("returns false for hand tool", () => {
    expect(isActiveToolNonLinearSnappable("hand")).toBe(false);
  });

  it("returns false for eraser tool", () => {
    expect(isActiveToolNonLinearSnappable("eraser")).toBe(false);
  });
});

describe("SnapCache", () => {
  afterEach(() => {
    SnapCache.destroy();
  });

  it("starts with empty reference snap points", () => {
    expect(SnapCache.getReferenceSnapPoints()).toBeNull();
  });

  it("stores and retrieves reference snap points", () => {
    const points = [
      [0, 0],
      [10, 10],
    ] as any;
    SnapCache.setReferenceSnapPoints(points);
    expect(SnapCache.getReferenceSnapPoints()).toBe(points);
  });

  it("starts with empty visible gaps", () => {
    expect(SnapCache.getVisibleGaps()).toBeNull();
  });

  it("stores and retrieves visible gaps", () => {
    const gaps = {
      horizontalGaps: [],
      verticalGaps: [],
    } as any;
    SnapCache.setVisibleGaps(gaps);
    expect(SnapCache.getVisibleGaps()).toBe(gaps);
  });

  it("destroy resets all cached values", () => {
    SnapCache.setReferenceSnapPoints([[0, 0]] as any);
    SnapCache.setVisibleGaps({
      horizontalGaps: [],
      verticalGaps: [],
    } as any);
    SnapCache.destroy();
    expect(SnapCache.getReferenceSnapPoints()).toBeNull();
    expect(SnapCache.getVisibleGaps()).toBeNull();
  });
});
