import { WhoWeAre } from "@/components/site/HomeSections";
import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata("hq");

export default function Page() {
  return <WhoWeAre asPage />;
}
