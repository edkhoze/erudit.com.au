"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SECTION_ORDER, SECTIONS } from "@/content/site";

/** Header links to the section pages; the current one is marked for screen readers and styled. */
export function MainNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="w-full md:ml-auto md:w-auto">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium sm:gap-x-5 sm:text-[15px]">
        {SECTION_ORDER.map((id) => {
          const { path, navLabel, color } = SECTIONS[id];
          const current = pathname === path || pathname.startsWith(`${path}/`);
          return (
            <li key={id}>
              <Link
                href={path}
                aria-current={current ? "page" : undefined}
                className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-[3px]"
                style={current ? { textDecorationColor: color } : undefined}
              >
                {navLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
