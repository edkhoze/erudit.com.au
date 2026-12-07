import Link from "next/link";
import { HERO, SECTION_ORDER, SECTIONS } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-5 sm:px-8">
      <Link href="/" className="font-pixel text-[28px] font-bold leading-none tracking-wide text-ink no-underline">
        ERUDIT
      </Link>
      <Link
        href="/play"
        className="retro-sm inline-flex h-11 items-center bg-amber px-4 font-bold text-ink no-underline hover:bg-[#ffc95f] md:order-last"
      >
        {HERO.playLabel}
      </Link>
      <nav aria-label="Main" className="w-full md:ml-auto md:w-auto">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium sm:gap-x-5 sm:text-[15px]">
          {SECTION_ORDER.map((id) => (
            <li key={id}>
              <Link
                href={id === "news" ? "/blog" : `/#${SECTIONS[id].anchor}`}
                className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline"
              >
                {SECTIONS[id].navLabel}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
