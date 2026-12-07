import Link from "next/link";
import { HERO } from "@/content/site";
import { MainNav } from "./MainNav";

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
      <MainNav />
    </header>
  );
}
