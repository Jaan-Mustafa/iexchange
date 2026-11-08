import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Create account",
  alternates: { canonical: "/register" },
};

export default function RegisterPage() {
  return (
    <PageShell className="flex items-start justify-center">
      <div className="w-full max-w-[380px] space-y-7 rounded-[24px] bg-surface p-7 sm:p-8">
        <div className="space-y-1.5">
          <h1 className="h2-type">Create an account</h1>
          <p className="text-[14px] leading-relaxed text-muted-foreground">
            Post your Apple device and reach buyers in Bangalore.
          </p>
        </div>
        <AuthForm mode="register" />
      </div>
    </PageShell>
  );
}
