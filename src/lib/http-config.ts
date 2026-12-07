// HTTP settings applied by next.config.ts. Kept here so the unit tests can check them.

/**
 * Security headers on every response. Vercel already adds Strict-Transport-Security (HTTPS
 * only), so it isn't repeated here. A full Content-Security-Policy is left for later: the game
 * and the inline styles would need careful allow-listing.
 */
export const SECURITY_HEADERS = [
  // Don't let other sites show this one inside a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // Browsers must trust the declared file type, never guess it.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see only "erudit.com.au" as the referrer, never full page addresses.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site never needs these, so no page (or anything it loads) can ask for them.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

/** www.erudit.com.au → erudit.com.au, keeping the path, so there is only one copy of the site. */
export const WWW_REDIRECT = {
  source: "/:path*",
  has: [{ type: "host" as const, value: "www.erudit.com.au" }],
  destination: "https://erudit.com.au/:path*",
  permanent: true,
};
