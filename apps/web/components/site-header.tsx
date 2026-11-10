import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { AuthMenu } from "@/components/auth-menu";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-12 max-w-[1200px] items-center gap-4 px-5 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-[17px] font-semibold tracking-[-0.02em]"
          aria-label="IExchange home"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.svg"
            alt=""
            width={22}
            height={22}
            className="h-[22px] w-[22px]"
          />
          IExchange
        </Link>

        <span className="hidden shrink-0 items-center gap-1 text-[13px] text-muted-foreground lg:flex">
          <MapPin className="h-3.5 w-3.5" />
          Bangalore
        </span>

        <Link
          href="/listings"
          aria-label="Search listings"
          className="ml-auto flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface sm:hidden"
        >
          <Search className="h-4 w-4" />
        </Link>

        <form
          action="/listings"
          className="ml-auto hidden min-w-0 max-w-md flex-1 items-center sm:flex"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              type="search"
              placeholder="Search iPhone, MacBook, AirPods"
              className="h-9 w-full rounded-full bg-surface pl-10 pr-4 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:bg-surface-strong/70"
            />
          </div>
        </form>

        <nav className="flex shrink-0 items-center gap-1">
          <Link
            href="/blog"
            className="hidden h-9 items-center px-3 text-[13px] text-muted-foreground transition-colors hover:text-foreground lg:flex"
          >
            Guides
          </Link>
          <AuthMenu />
          <Button asChild size="sm" className="h-9 px-4 text-[13px]">
            <Link href="/post">
              <span className="hidden sm:inline">Post an ad</span>
              <span className="sm:hidden">Sell</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
