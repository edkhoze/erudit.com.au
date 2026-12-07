import { describe, expect, it, vi } from "vitest";
import { COMPANY, CONTACT } from "@/content/site";
import { FORMWIT_ENDPOINT, HONEYPOT_FIELD, sendContactMessage } from "@/lib/contact";

const message = { name: " Ada ", email: " ada@example.com ", message: " Hello \n", source: "game" as const };

describe("sendContactMessage", () => {
  it("posts JSON to FormWit with trimmed fields, the source and an empty honeypot", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    expect(await sendContactMessage(message, fetchMock)).toBe(true);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(FORMWIT_ENDPOINT);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json", Accept: "application/json" });
    expect(JSON.parse(init.body)).toEqual({
      name: "Ada",
      email: "ada@example.com",
      message: "Hello",
      source: "game",
      [HONEYPOT_FIELD]: "",
    });
  });

  it("passes the honeypot through, so FormWit can flag bots", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    await sendContactMessage({ ...message, botcheck: "spam" }, fetchMock);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)[HONEYPOT_FIELD]).toBe("spam");
  });

  it("reports failure on an error status or no connection", async () => {
    expect(await sendContactMessage(message, vi.fn().mockResolvedValue(new Response("", { status: 500 })))).toBe(false);
    expect(await sendContactMessage(message, vi.fn().mockRejectedValue(new TypeError("offline")))).toBe(false);
  });

  it("sends to FormWit over HTTPS", () => {
    expect(FORMWIT_ENDPOINT).toMatch(/^https:\/\/app\.formwit\.com\/api\/s\/[0-9a-f-]+$/);
  });
});

describe("contact copy", () => {
  it("uses the Erudit address", () => {
    expect(COMPANY.email).toBe("eljefe@erudit.com.au");
    expect(CONTACT.emailLabel).toContain(COMPANY.email);
  });

  it("tells people what to do if the form fails", () => {
    expect(CONTACT.form.error).toContain(COMPANY.email);
  });
});
