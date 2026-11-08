import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "@iexchange/shared";

export function CategoryGrid() {
  return (
    <section aria-labelledby="categories-heading">
      <div className="flex items-end justify-between gap-4">
        <h2 id="categories-heading" className="h2-type">
          Shop by device
        </h2>
        <Link
          href="/listings"
          className="text-[13px] font-medium text-brand transition-colors hover:text-brand-hover"
        >
          All devices
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            href={`/listings?category=${category.slug}`}
            className="group relative flex min-h-[112px] flex-col justify-end rounded-[18px] bg-surface p-5 transition-colors hover:bg-surface-strong"
          >
            <ArrowUpRight className="absolute right-5 top-5 h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span className="text-[15px] font-medium leading-tight">
              {category.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
