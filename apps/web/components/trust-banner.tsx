import Link from "next/link";
import { GradientHeading } from "@/components/gradient-heading";
import { Button } from "@/components/ui/button";

const POINTS = [
  {
    title: "Reviewed listings",
    body: "Every new listing is checked by a human before it appears in search.",
  },
  {
    title: "The details that matter",
    body: "Condition, battery health and Activation Lock status on every ad.",
  },
  {
    title: "Local by design",
    body: "Bangalore sellers only. Inspect the device before you pay.",
  },
];

export function TrustBanner() {
  return (
    <section className="rounded-[24px] bg-surface px-6 py-10 sm:px-10 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <GradientHeading
            highlight="Less guessing."
            rest="More checking it yourself."
            className="max-w-xl"
          />
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            IExchange shows the details that decide a used Apple purchase — then
            puts you in touch with the seller so you can verify the device in
            person.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/post">Sell a device</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/safety">Safety tips</Link>
          </Button>
        </div>
      </div>

      <div className="mt-10 grid gap-6 border-t border-border/70 pt-8 sm:grid-cols-3">
        {POINTS.map((point) => (
          <div key={point.title}>
            <p className="text-[14px] font-semibold">{point.title}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              {point.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
