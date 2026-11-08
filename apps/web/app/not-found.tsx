import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center justify-center px-5 py-24 text-center">
        <p className="text-[13px] font-medium text-muted-foreground">404</p>
        <h1 className="h1-type mt-3">Page not found</h1>
        <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
          The listing may have been sold or removed. Try browsing the latest
          devices instead.
        </p>
        <Link
          href="/listings"
          className="mt-7 inline-flex h-11 items-center rounded-full bg-brand px-5 text-[15px] font-medium text-white hover:bg-brand-hover"
        >
          Browse listings
        </Link>
      </main>
    </div>
  );
}
