import { pointFrom } from "../src/point";
import { lineSegment } from "../src/segment";
import {
  rectangle,
  rectangleFromNumberSequence,
  rectangleIntersectLineSegment,
  rectangleIntersectRectangle,
} from "../src/rectangle";

import type { GlobalPoint } from "../src/types";

describe("rectangle", () => {
  it("creates a rectangle from two points", () => {
    const r = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(10, 10),
    );
    expect(r).toEqual([pointFrom(0, 0), pointFrom(10, 10)]);
  });
});

describe("rectangleFromNumberSequence", () => {
  it("creates a rectangle from four numbers", () => {
    const r = rectangleFromNumberSequence<GlobalPoint>(1, 2, 3, 4);
    expect(r).toEqual([pointFrom(1, 2), pointFrom(3, 4)]);
  });
});

describe("rectangleIntersectLineSegment", () => {
  it("returns intersection points when a segment crosses the rectangle", () => {
    const r = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(10, 10),
    );
    // A horizontal line crossing through the middle
    const seg = lineSegment(
      pointFrom<GlobalPoint>(-5, 5),
      pointFrom<GlobalPoint>(15, 5),
    );
    const result = rectangleIntersectLineSegment(r, seg);
    expect(result.length).toBe(2);
    // Should intersect left edge at (0, 5) and right edge at (10, 5)
    const xs = result.map((p) => p[0]).sort((a, b) => a - b);
    expect(xs[0]).toBeCloseTo(0);
    expect(xs[1]).toBeCloseTo(10);
  });

  it("returns empty array when segment does not intersect", () => {
    const r = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(10, 10),
    );
    const seg = lineSegment(
      pointFrom<GlobalPoint>(20, 20),
      pointFrom<GlobalPoint>(30, 30),
    );
    const result = rectangleIntersectLineSegment(r, seg);
    expect(result.length).toBe(0);
  });

  it("handles a vertical line crossing the rectangle", () => {
    const r = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(10, 10),
    );
    const seg = lineSegment(
      pointFrom<GlobalPoint>(5, -5),
      pointFrom<GlobalPoint>(5, 15),
    );
    const result = rectangleIntersectLineSegment(r, seg);
    expect(result.length).toBe(2);
    const ys = result.map((p) => p[1]).sort((a, b) => a - b);
    expect(ys[0]).toBeCloseTo(0);
    expect(ys[1]).toBeCloseTo(10);
  });

  it("handles a diagonal line crossing through corner regions", () => {
    const r = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(10, 10),
    );
    // Diagonal from (-1,-1) to (11,11) crosses four edges (enters and exits
    // through both top/left and bottom/right corners)
    const seg = lineSegment(
      pointFrom<GlobalPoint>(-1, -1),
      pointFrom<GlobalPoint>(11, 11),
    );
    const result = rectangleIntersectLineSegment(r, seg);
    // The diagonal intersects all four edges of the rectangle
    expect(result.length).toBe(4);
  });
});

describe("rectangleIntersectRectangle", () => {
  it("returns true when rectangles overlap", () => {
    const r1 = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(10, 10),
    );
    const r2 = rectangle(
      pointFrom<GlobalPoint>(5, 5),
      pointFrom<GlobalPoint>(15, 15),
    );
    expect(rectangleIntersectRectangle(r1, r2)).toBe(true);
  });

  it("returns false when rectangles do not overlap", () => {
    const r1 = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(10, 10),
    );
    const r2 = rectangle(
      pointFrom<GlobalPoint>(20, 20),
      pointFrom<GlobalPoint>(30, 30),
    );
    expect(rectangleIntersectRectangle(r1, r2)).toBe(false);
  });

  it("returns false when rectangles share only an edge (not overlapping interior)", () => {
    const r1 = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(10, 10),
    );
    const r2 = rectangle(
      pointFrom<GlobalPoint>(10, 0),
      pointFrom<GlobalPoint>(20, 10),
    );
    expect(rectangleIntersectRectangle(r1, r2)).toBe(false);
  });

  it("returns true when one rectangle is fully inside another", () => {
    const r1 = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(20, 20),
    );
    const r2 = rectangle(
      pointFrom<GlobalPoint>(5, 5),
      pointFrom<GlobalPoint>(15, 15),
    );
    expect(rectangleIntersectRectangle(r1, r2)).toBe(true);
  });

  it("returns true for partial horizontal overlap", () => {
    const r1 = rectangle(
      pointFrom<GlobalPoint>(0, 0),
      pointFrom<GlobalPoint>(10, 10),
    );
    const r2 = rectangle(
      pointFrom<GlobalPoint>(5, 0),
      pointFrom<GlobalPoint>(15, 10),
    );
    expect(rectangleIntersectRectangle(r1, r2)).toBe(true);
  });
});
