import Link from "next/link";
import { CATEGORIES } from "@iexchange/shared";
import { GradientHeading } from "@/components/gradient-heading";

const IMAGES: Record<string, string> = {
  iphones: "/categories/iphones.webp",
  macbooks: "/categories/macbooks.webp",
  ipads: "/categories/ipads.webp",
  watches: "/categories/watches.webp",
  airpods: "/categories/airpods.webp",
  accessories: "/categories/accessories.webp",
};

export function CategoryGrid() {
  return (
    <section aria-labelledby="categories-heading">
      <div className="flex items-end justify-between gap-4">
        <GradientHeading
          id="categories-heading"
          highlight="Shop"
          rest="by device"
          className="w-fit"
        />
        <Link
          href="/listings"
          className="text-[13px] font-medium text-brand transition-colors hover:text-brand-hover"
        >
          All devices
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-6">
        {CATEGORIES.map((category) => (
          <Link key={category.slug} href={`/listings?category=${category.slug}`} className="group block">
            <div className="aspect-[400/260] overflow-hidden rounded-[18px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={IMAGES[category.slug]}
                alt={category.label}
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            </div>
            <span className="mt-3 block text-[15px] font-medium">
              {category.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
