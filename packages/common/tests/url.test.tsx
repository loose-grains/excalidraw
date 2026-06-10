import { normalizeLink, isLocalLink } from "../src/url";

describe("isLocalLink", () => {
  it("should detect local links", () => {
    expect(isLocalLink("/path")).toBe(true);
    expect(isLocalLink(`${location.origin}/path`)).toBe(true);
  });

  it("should reject external links", () => {
    expect(isLocalLink("https://evil.com")).toBe(false);
    expect(isLocalLink(null)).toBe(false);
  });

  it("should not be bypassed by origin as substring", () => {
    expect(isLocalLink(`https://evil.com/?${location.origin}`)).toBe(false);
    expect(isLocalLink(`https://evil.com/${location.origin}`)).toBe(false);
  });
});

describe("normalizeLink", () => {
  // NOTE not an extensive XSS test suite, just to check if we're not
  // regressing in sanitization
  it("should sanitize links", () => {
    expect(
      // eslint-disable-next-line no-script-url
      normalizeLink(`javascript://%0aalert(document.domain)`).startsWith(
        // eslint-disable-next-line no-script-url
        `javascript:`,
      ),
    ).toBe(false);
    expect(normalizeLink("ola")).toBe("ola");
    expect(normalizeLink(" ola")).toBe("ola");

    expect(normalizeLink("https://www.excalidraw.com")).toBe(
      "https://www.excalidraw.com",
    );
    expect(normalizeLink("www.excalidraw.com")).toBe("www.excalidraw.com");
    expect(normalizeLink("/ola")).toBe("/ola");
    expect(normalizeLink("http://test")).toBe("http://test");
    expect(normalizeLink("ftp://test")).toBe("ftp://test");
    expect(normalizeLink("file://")).toBe("file://");
    expect(normalizeLink("file://")).toBe("file://");
    expect(normalizeLink("[test](https://test)")).toBe("[test](https://test)");
    expect(normalizeLink("[[test]]")).toBe("[[test]]");
    expect(normalizeLink("<test>")).toBe("<test>");
    expect(normalizeLink("test&")).toBe("test&");
  });
});
