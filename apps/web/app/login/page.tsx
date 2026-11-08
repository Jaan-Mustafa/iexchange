import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <PageShell className="flex items-start justify-center">
      <div className="w-full max-w-sm space-y-6 rounded-card border border-border p-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Sign in</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to post listings and contact sellers.
          </p>
        </div>
        <AuthForm mode="login" />
      </div>
    </PageShell>
  );
}
