import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Safety tips",
  alternates: { canonical: "/safety" },
};

const TIPS = [
  "Never share your UPI PIN, OTP or scan unknown QR codes.",
  "Do not pay in advance. Inspect the device in person before paying.",
  "Meet in a public place during the day, ideally with someone else.",
  "Ask the seller to switch the device on and check Activation Lock is OFF.",
  "Check battery health in Settings → Battery → Battery Health.",
  "Verify the serial number in Settings → General → About.",
  "Test the camera, speakers, charging port and Face ID.",
  "Report suspicious listings — press the report link on the listing.",
];

export default function SafetyPage() {
  return (
    <PageShell className="max-w-3xl">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success-soft text-success">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h1 className="h1-type">Safety tips</h1>
          <p className="text-[15px] text-muted-foreground">
            Buying or selling a used Apple device safely.
          </p>
        </div>
      </div>
      <ol className="space-y-3">
        {TIPS.map((tip, index) => (
          <li
            key={tip}
            className="flex gap-4 border-b border-border/70 py-4 text-[15px] leading-relaxed"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-semibold">
              {index + 1}
            </span>
            {tip}
          </li>
        ))}
      </ol>
    </PageShell>
  );
}
