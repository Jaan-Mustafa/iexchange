import type { Metadata } from "next";
import { GoogleCallback } from "@/components/google-callback";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Signing in with Google",
  robots: { index: false, follow: false },
};

export default function GoogleCallbackPage() {
  return (
    <PageShell className="flex min-h-[50vh] items-center justify-center">
      <GoogleCallback />
    </PageShell>
  );
}
