import Link from "next/link";
import type { CSSProperties } from "react";
import { SECTION_ORDER, SECTIONS, type SectionId } from "@/content/site";

// The five places of the game's town, drawn in CSS as a street. Each building
// links to its section. Same colours as the game (src/content/site.ts).
const INK = "#1b1d22";

const BUILDINGS: Record<SectionId, { label: string; box: CSSProperties; door?: CSSProperties }> = {
  hq: {
    label: "ERUDIT HQ",
    box: {
      width: "100%",
      height: 170,
      background:
        "repeating-linear-gradient(90deg, transparent 0 22px, #dfe7ea 22px 25px), repeating-linear-gradient(0deg, #2d6178 0 16px, #dfe7ea 16px 19px)",
    },
  },
  workshop: {
    label: "THE WORKSHOP",
    box: { width: "100%", height: 110, background: "repeating-linear-gradient(90deg, #6f7f8b 0 6px, #5f6e79 6px 12px)" },
    door: {
      position: "absolute",
      left: "30%",
      right: "30%",
      bottom: 0,
      height: "60%",
      border: `2px solid ${INK}`,
      borderBottom: 0,
      background: "repeating-linear-gradient(0deg, #f0883c 0 6px, #c86a26 6px 8px)",
    },
  },
  market: { label: "THE MARKET", box: {} },
  news: {
    label: "NEWSSTAND",
    box: {
      width: "70%",
      height: 100,
      background:
        "linear-gradient(#2f6b4f, #2f6b4f) 0 0 / 100% 24px no-repeat, repeating-linear-gradient(90deg, #e8453c 0 8px, #2a7fd4 8px 16px, #f2c94c 16px 24px, #f1ecdf 24px 28px) 0 34px / 100% 40px no-repeat, #2f6b4f",
    },
  },
  phone: {
    label: "PHONE BOX",
    box: {
      width: "34%",
      minWidth: 44,
      height: 130,
      background: "repeating-linear-gradient(0deg, #b8302a 0 4px, #bfe1ea 4px 14px) 50% 30px / 70% 80px no-repeat, #b8302a",
    },
  },
};

const STALL_COLORS = ["#e5a11f", "#2a7fd4"];

export function Street() {
  return (
    <div>
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <ul className="grid grid-cols-2 items-end gap-x-4 gap-y-8 px-2 sm:grid-cols-3 lg:grid-cols-5" aria-label="Places in the Erudit town">
          {SECTION_ORDER.map((id, i) => {
            const b = BUILDINGS[id];
            const s = SECTIONS[id];
            return (
              <li key={id} className={id === "phone" ? "col-span-2 sm:col-span-1" : undefined}>
                <Link
                  href={id === "news" ? "/blog" : `#${s.anchor}`}
                  className="group flex flex-col items-center gap-2.5 text-ink no-underline"
                >
                  {id === "market" ? (
                    <span aria-hidden="true" className="grid h-[90px] w-full grid-cols-2 gap-2">
                      {STALL_COLORS.map((c) => (
                        <span
                          key={c}
                          className="border-[3px] border-ink"
                          style={{ background: `repeating-linear-gradient(90deg, ${c} 0 10px, #fffaf0 10px 20px)` }}
                        />
                      ))}
                    </span>
                  ) : (
                    <span aria-hidden="true" className="relative block border-[3px] border-ink" style={b.box}>
                      {b.door && <span style={b.door} />}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-2 font-pixel text-[13px] group-hover:underline">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink"
                      style={{ background: s.color }}
                    >
                      {i + 1}
                    </span>
                    {b.label}
                    <span className="sr-only">: {s.title}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-hidden="true" className="road mt-5" />
    </div>
  );
}
