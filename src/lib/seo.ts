import type { Metadata } from "next";
import { SECTION_DESCRIPTIONS, SECTIONS, type SectionId } from "@/content/site";

/** The live site. Used for canonical URLs, the sitemap and social cards. */
export const SITE_URL = "https://erudit.com.au";

/** Title, description and canonical URL for a section's own page. */
export function sectionMetadata(id: SectionId): Metadata {
  const s = SECTIONS[id];
  const title = `${s.title} | Erudit`;
  const description = SECTION_DESCRIPTIONS[id];
  return {
    title,
    description,
    alternates: { canonical: s.path },
    openGraph: { title, description, url: s.path, siteName: "Erudit", locale: "en_AU", type: "website" },
  };
}
