import Link from "next/link";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/listings", label: "All devices" },
      { href: "/listings?category=iphones", label: "iPhones" },
      { href: "/listings?category=macbooks", label: "MacBooks" },
      { href: "/listings?category=ipads", label: "iPads" },
      { href: "/listings?category=watches", label: "Apple Watch" },
    ],
  },
  {
    title: "Sell",
    links: [
      { href: "/post", label: "Post an ad" },
      { href: "/account/listings", label: "My listings" },
      { href: "/account", label: "Account settings" },
      { href: "/dealers/sp-road-gadgets", label: "Dealer storefront" },
    ],
  },
  {
    title: "Guides",
    links: [
      { href: "/blog", label: "All buying guides" },
      { href: "/blog/buy-second-hand-iphone", label: "Second-hand iPhone" },
      { href: "/blog/buy-second-hand-macbook", label: "Second-hand MacBook" },
      { href: "/blog/buy-second-hand-ipad", label: "Second-hand iPad" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/safety", label: "Safety tips" },
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70">
      <div className="mx-auto max-w-[1200px] px-5 py-14 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] lg:gap-10">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.svg"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5"
              />
              <p className="text-[17px] font-semibold tracking-[-0.02em]">
                IExchange
              </p>
            </div>
            <p className="mt-2 max-w-[240px] text-[13px] leading-relaxed text-muted-foreground">
              A quieter marketplace for used Apple products in Bangalore.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-[13px] font-semibold">{column.title}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-6 text-[12px] text-muted-foreground">
          <p>© {new Date().getFullYear()} IExchange. Bangalore, India.</p>
          <p>Independent marketplace. Not affiliated with Apple Inc.</p>
        </div>
      </div>
    </footer>
  );
}
