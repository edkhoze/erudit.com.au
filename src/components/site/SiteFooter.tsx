import Link from "next/link";
import { COMPANY, HERO } from "@/content/site";

export function SiteFooter() {
  return (
    <footer>
      <div aria-hidden="true" className="boardwalk" />
      <div className="bg-sea text-paper">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm sm:px-8">
          <span className="font-pixel text-base">ERUDIT</span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href={`mailto:${COMPANY.email}`} className="text-paper underline-offset-4 hover:underline">
              {COMPANY.email}
            </a>
            <Link href="/play" className="text-paper underline-offset-4 hover:underline">
              {HERO.playLabel}
            </Link>
            <span data-testid="copyright">
              © {new Date().getFullYear()} {COMPANY.legalName} · Australia
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
