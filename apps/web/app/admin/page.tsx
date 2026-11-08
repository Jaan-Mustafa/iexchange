import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Moderation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminPage() {
  return (
    <PageShell>
      <AdminDashboard />
    </PageShell>
  );
}
