import type { Metadata } from "next";
import { Silkscreen } from "next/font/google";
import { CityGame } from "@/components/game/CityGame";
import { getSortedPostsData } from "@/lib/posts";

const pixel = Silkscreen({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-pixel" });

export const metadata: Metadata = {
  title: "Play | Erudit",
  alternates: { canonical: "/play" },
  description: "Walk around the Erudit town to find out who we are, what makes us different and what we do.",
};

export default function PlayPage() {
  const posts = getSortedPostsData().map(({ slug, title, date, excerpt }) => ({ slug, title, date, excerpt }));
  return (
    <div className={pixel.variable}>
      <CityGame posts={posts} />
    </div>
  );
}
