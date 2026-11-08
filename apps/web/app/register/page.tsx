import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <PageShell className="flex items-start justify-center">
      <div className="w-full max-w-sm space-y-6 rounded-card border border-border p-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Create an account</h1>
          <p className="text-sm text-muted-foreground">
            Post your Apple device and reach buyers in Bangalore.
          </p>
        </div>
        <AuthForm mode="register" />
      </div>
    </PageShell>
  );
}
