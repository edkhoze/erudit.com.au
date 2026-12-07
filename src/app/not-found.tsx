import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[760px] flex-col items-start gap-5 px-5 py-24 sm:px-8">
      <span className="font-pixel text-[13px] text-muted">404 · OFF THE MAP</span>
      <h1 className="m-0 font-display text-[40px] leading-tight font-bold sm:text-[52px]">Page not found</h1>
      <p className="m-0 text-lg leading-relaxed text-body">This street doesn&apos;t exist. Head back into town.</p>
      <Link href="/" className="retro-sm inline-flex h-12 items-center bg-amber px-5 font-bold text-ink no-underline">
        Back to the home page
      </Link>
    </div>
  );
}
