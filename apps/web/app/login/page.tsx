import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Sign in",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <PageShell className="flex items-start justify-center">
      <div className="w-full max-w-[380px] space-y-7 rounded-[24px] bg-surface p-7 sm:p-8">
        <div className="space-y-1.5">
          <h1 className="h2-type">Sign in</h1>
          <p className="text-[14px] leading-relaxed text-muted-foreground">
            Sign in to post listings and contact sellers.
          </p>
        </div>
        <AuthForm mode="login" />
      </div>
    </PageShell>
  );
}
