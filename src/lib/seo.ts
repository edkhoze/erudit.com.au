import type { Metadata } from "next";
import { COMPANY, HERO, SECTION_DESCRIPTIONS, SECTIONS, type SectionId } from "@/content/site";

/** The live site. Used for canonical URLs, the sitemap and social cards. */
export const SITE_URL = "https://erudit.com.au";

/**
 * The social preview image (drawn by src/app/opengraph-image.tsx). Pages that set their own
 * openGraph settings must list it, or they replace the site-wide image with none.
 */
export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${COMPANY.name}: ${HERO.headline}`,
};

/** Title, description and canonical URL for a section's own page. */
export function sectionMetadata(id: SectionId): Metadata {
  const s = SECTIONS[id];
  const title = `${s.title} | Erudit`;
  const description = SECTION_DESCRIPTIONS[id];
  return {
    title,
    description,
    alternates: { canonical: s.path },
    openGraph: { title, description, url: s.path, siteName: "Erudit", locale: "en_AU", type: "website", images: [OG_IMAGE] },
  };
}
