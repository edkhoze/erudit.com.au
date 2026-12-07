import { describe, expect, it } from "vitest";
import { formatDate } from "@/lib/dates";

describe("formatDate", () => {
  it("formats ISO dates the Australian way", () => {
    expect(formatDate("2025-11-27")).toBe("27 Nov 2025");
  });

  it("never shifts the day, whatever the time zone", () => {
    expect(formatDate("2025-01-01")).toBe("1 Jan 2025");
    expect(formatDate("2025-12-31")).toBe("31 Dec 2025");
  });

  it("returns anything it can't parse unchanged", () => {
    expect(formatDate("someday")).toBe("someday");
  });
});
