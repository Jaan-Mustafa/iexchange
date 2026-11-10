import Link from "next/link";
import { GUIDES, GUIDE_IMAGES } from "@/lib/guides";
import { GradientHeading } from "@/components/gradient-heading";

export function GuidesSection() {
  return (
    <section aria-labelledby="guides-heading">
      <div className="flex items-end justify-between gap-4">
        <div>
          <GradientHeading
            id="guides-heading"
            highlight="Guide"
            rest="to buying second-hand"
            className="w-fit"
          />
          <p className="mt-1.5 text-[14px] text-muted-foreground">
            What to check on every device before you pay.
          </p>
        </div>
        <Link
          href="/blog"
          className="shrink-0 text-[13px] font-medium text-brand transition-colors hover:text-brand-hover"
        >
          All guides
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-5">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/blog/${guide.slug}`}
            className="group block"
          >
            <div className="aspect-[400/260] overflow-hidden rounded-[18px] bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={GUIDE_IMAGES[guide.category]}
                alt={`Second-hand ${guide.device} buying guide`}
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            </div>
            <span className="mt-3 block text-[15px] font-medium transition-colors group-hover:text-brand">
              {guide.device} buying guide
            </span>
            <span className="mt-0.5 block text-[13px] text-muted-foreground">
              {guide.readTime}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
