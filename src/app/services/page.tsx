import { Services } from "@/components/site/HomeSections";
import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata("market");

export default function Page() {
  return <Services asPage />;
}
