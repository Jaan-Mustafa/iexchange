import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <PageShell className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">About IExchange</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        IExchange is a Bangalore-first marketplace for used Apple products. We
        bring verified dealers and individual sellers into one place, with the
        details buyers actually need: condition grade, battery health,
        Activation Lock status, warranty and bill availability.
      </p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Our goal is simple — make buying and selling a used iPhone or Mac feel
        as safe as buying a new one. We start in Bangalore and expand only when
        the model is repeatable.
      </p>
    </PageShell>
  );
}
