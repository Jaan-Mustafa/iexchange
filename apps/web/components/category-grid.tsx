import Link from "next/link";
import {
  Cable,
  Headphones,
  Laptop,
  Smartphone,
  Tablet,
  Watch,
  type LucideIcon,
} from "lucide-react";
import { CATEGORIES } from "@iexchange/shared";

const ICONS: Record<string, LucideIcon> = {
  iphones: Smartphone,
  macbooks: Laptop,
  ipads: Tablet,
  watches: Watch,
  airpods: Headphones,
  accessories: Cable,
};

export function CategoryGrid() {
  return (
    <section aria-labelledby="categories-heading" className="space-y-4">
      <h2 id="categories-heading" className="text-lg font-semibold">
        Browse by category
      </h2>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {CATEGORIES.map((category) => {
          const Icon = ICONS[category.slug] ?? Smartphone;
          return (
            <Link
              key={category.slug}
              href={`/listings?category=${category.slug}`}
              className="group flex flex-col items-center gap-2 rounded-card border border-border bg-background px-3 py-5 text-center transition-colors hover:border-brand/40 hover:bg-brand-soft/40"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-muted-foreground transition-colors group-hover:bg-background group-hover:text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-xs font-medium sm:text-sm">
                {category.label}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
