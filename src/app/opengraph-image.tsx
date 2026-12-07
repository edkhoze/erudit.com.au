import { ImageResponse } from "next/og";
import { COMPANY, HERO, SECTION_ORDER, SECTIONS } from "@/content/site";
import { OG_IMAGE } from "@/lib/seo";

// The picture shown when a link to the site is shared (LinkedIn, Slack, iMessage, ...).
// Drawn in code at build time, in the website's style: cream paper, ink outlines, the street.

export const alt = OG_IMAGE.alt;
export const size = { width: OG_IMAGE.width, height: OG_IMAGE.height };
export const contentType = "image/png";

const INK = "#1b1d22";
const PAPER = "#f6f1e6";

/** One building of the street, as simple boxes (the image renderer has no CSS patterns). */
function Building({ id }: { id: (typeof SECTION_ORDER)[number] }) {
  const box = { display: "flex", border: `4px solid ${INK}`, position: "relative" as const };
  switch (id) {
    case "hq":
      return (
        <div style={{ ...box, width: 190, height: 150, background: "#2d6178", flexWrap: "wrap", padding: 8, gap: 6 }}>
          {Array.from({ length: 15 }, (_, i) => (
            <div key={i} style={{ width: 28, height: 30, background: i % 4 === 1 ? "#f3d58c" : "#9fd3e4" }} />
          ))}
        </div>
      );
    case "workshop":
      return (
        <div style={{ ...box, width: 200, height: 100, background: "#6f7f8b", justifyContent: "center", alignItems: "flex-end" }}>
          <div style={{ width: 80, height: 62, background: "#f0883c", border: `4px solid ${INK}`, borderBottom: "none" }} />
        </div>
      );
    case "market":
      return (
        <div style={{ display: "flex", gap: 10 }}>
          {["#e5a11f", "#2a7fd4"].map((c) => (
            <div key={c} style={{ ...box, width: 90, height: 80, background: "#fffaf0" }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ width: 11, height: "100%", marginLeft: i === 0 ? 0 : 11, background: c }} />
              ))}
            </div>
          ))}
        </div>
      );
    case "news":
      return (
        <div style={{ ...box, width: 150, height: 95, background: "#2f6b4f", alignItems: "center", justifyContent: "center", gap: 6 }}>
          {["#e8453c", "#2a7fd4", "#f2c94c", "#f1ecdf", "#e8453c"].map((c, i) => (
            <div key={i} style={{ width: 16, height: 40, background: c }} />
          ))}
        </div>
      );
    case "phone":
      return (
        <div style={{ ...box, width: 64, height: 125, background: "#b8302a", justifyContent: "center", paddingTop: 22 }}>
          <div style={{ width: 36, height: 70, background: "#bfe1ea" }} />
        </div>
      );
  }
}

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PAPER, color: INK }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "56px 72px 0", gap: 18, flexGrow: 1 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: 10 }}>ERUDIT</div>
            <div style={{ fontSize: 22, color: "#5b5648" }}>erudit.com.au</div>
          </div>
          <div style={{ fontSize: 24, color: "#5b5648", textTransform: "uppercase", letterSpacing: 2 }}>{COMPANY.tagline}</div>
          <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 1000 }}>
            {HERO.headline}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "0 72px" }}>
          {SECTION_ORDER.map((id) => (
            <div key={id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <Building id={id} />
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  background: SECTIONS[id].color,
                  border: `3px solid ${INK}`,
                  marginBottom: 6,
                }}
              />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", height: 54, background: "#3d3f45" }}>
          <div style={{ height: 8, background: "#cfc9bc" }} />
          <div style={{ display: "flex", gap: 30, marginTop: 15, paddingLeft: 10 }}>
            {Array.from({ length: 21 }, (_, i) => (
              <div key={i} style={{ width: 30, height: 6, background: "#e3cf74" }} />
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
