import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { SECURITY_HEADERS, WWW_REDIRECT } from "@/lib/http-config";

const header = (key: string) => SECURITY_HEADERS.find((h) => h.key === key)?.value;

describe("security headers", () => {
  it("stop other sites framing the site", () => {
    expect(header("X-Frame-Options")).toBe("DENY");
    expect(header("Content-Security-Policy")).toContain("frame-ancestors 'none'");
  });

  it("stop browsers guessing file types and leaking full page addresses", () => {
    expect(header("X-Content-Type-Options")).toBe("nosniff");
    expect(header("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  });

  it("switch off camera, microphone and location", () => {
    for (const feature of ["camera=()", "microphone=()", "geolocation=()"]) {
      expect(header("Permissions-Policy")).toContain(feature);
    }
  });

  it("are applied to every page by next.config", async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toEqual([{ source: "/:path*", headers: SECURITY_HEADERS }]);
  });
});

describe("www redirect", () => {
  it("sends www.erudit.com.au to erudit.com.au, keeping the path, permanently", async () => {
    expect(WWW_REDIRECT).toEqual({
      source: "/:path*",
      has: [{ type: "host", value: "www.erudit.com.au" }],
      destination: "https://erudit.com.au/:path*",
      permanent: true,
    });
    expect(await nextConfig.redirects!()).toContainEqual(WWW_REDIRECT);
  });
});
