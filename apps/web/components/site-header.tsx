import Link from "next/link";
import {
  Bell,
  Heart,
  MapPin,
  MessageCircle,
  Plus,
  Search,
} from "lucide-react";
import { AuthMenu } from "@/components/auth-menu";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 lg:px-6">
        <Link
          href="/"
          className="shrink-0 text-lg font-bold tracking-tight"
          aria-label="IExchange home"
        >
          I<span className="text-brand">Exchange</span>
        </Link>

        <button
          type="button"
          className="hidden shrink-0 items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-surface sm:flex"
        >
          <MapPin className="h-4 w-4" />
          Bangalore
        </button>

        <form
          action="/listings"
          className="flex min-w-0 flex-1 items-center gap-2"
        >
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              type="search"
              placeholder="Search iPhone 15, MacBook Air, AirPods…"
              className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-brand focus:bg-background"
            />
          </div>
          <Button
            type="submit"
            size="icon"
            className="hidden sm:inline-flex"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </Button>
        </form>

        <nav className="flex shrink-0 items-center gap-1">
          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Link href="/wishlist" aria-label="Wishlist">
              <Heart className="h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Link href="/inbox" aria-label="Inbox">
              <MessageCircle className="h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Link href="/notifications" aria-label="Notifications">
              <Bell className="h-5 w-5" />
            </Link>
          </Button>
          <AuthMenu />
          <Button asChild size="sm">
            <Link href="/post">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Post Ad</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
