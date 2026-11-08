import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <div>
          <p className="text-base font-bold">
            I<span className="text-brand">Exchange</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            A safer marketplace for used Apple products in Bangalore.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Popular models</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/listings?q=iPhone%2015" className="hover:text-foreground">iPhone 15</Link></li>
            <li><Link href="/listings?q=iPhone%2014" className="hover:text-foreground">iPhone 14</Link></li>
            <li><Link href="/listings?q=MacBook%20Air" className="hover:text-foreground">MacBook Air</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Company</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/about" className="hover:text-foreground">About</Link></li>
            <li><Link href="/safety" className="hover:text-foreground">Safety tips</Link></li>
            <li><Link href="/terms" className="hover:text-foreground">Terms</Link></li>
            <li><Link href="/privacy" className="hover:text-foreground">Privacy</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Areas</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Koramangala</li>
            <li>HSR Layout</li>
            <li>Whitefield</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-4 text-xs text-muted-foreground lg:px-6">
          © {new Date().getFullYear()} IExchange. Built for Bangalore.
        </div>
      </div>
    </footer>
  );
}
