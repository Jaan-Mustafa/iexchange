import type { Metadata } from "next";
import { AccountSettings } from "@/components/account-settings";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Account settings",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AccountPage() {
  return (
    <PageShell>
      <AccountSettings />
    </PageShell>
  );
}
