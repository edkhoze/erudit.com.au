import { Contact } from "@/components/site/HomeSections";
import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata("phone");

export default function Page() {
  return <Contact asPage />;
}
