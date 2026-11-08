import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TrustBanner() {
  return (
    <section className="flex flex-col gap-4 rounded-card border border-brand/20 bg-brand-soft p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background text-brand">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-semibold">
            Verify and sell with confidence
          </p>
          <p className="text-sm text-muted-foreground">
            Verified sellers get more responses. Every listing shows battery
            health, condition and Activation Lock status.
          </p>
        </div>
      </div>
      <Button asChild variant="outline" className="shrink-0 bg-background">
        <Link href="/post">Post an ad</Link>
      </Button>
    </section>
  );
}
