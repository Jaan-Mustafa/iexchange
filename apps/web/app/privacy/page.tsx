import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Privacy policy",
  alternates: { canonical: "/privacy" },
  description:
    "How IExchange collects, uses and protects your information, including Google sign-in.",
};

export default function PrivacyPage() {
  return (
    <PageShell className="max-w-[720px] space-y-8">
      <div>
        <h1 className="h1-type">Privacy policy</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Last updated 8 November 2026
        </p>
      </div>

      <section className="space-y-2 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-[17px] font-semibold text-foreground">
          Information we collect
        </h2>
        <p>
          Account details you provide (name, email, optional phone number),
          listings you create (including photos and device details), contact
          events when a buyer reveals your number, reports you submit, and basic
          technical logs needed to operate and secure the service.
        </p>
        <p>
          If you sign in with Google, we receive your Google account ID, name,
          email address and whether Google has verified that email. We do not
          receive your Google password.
        </p>
      </section>

      <section className="space-y-2 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-[17px] font-semibold text-foreground">
          How we use it
        </h2>
        <p>
          To create and secure your account, publish and moderate listings,
          connect buyers with sellers, prevent fraud and abuse, and understand
          which listings get legitimate interest.
        </p>
      </section>

      <section className="space-y-2 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-[17px] font-semibold text-foreground">
          Sharing
        </h2>
        <p>
          We use Cloudflare for hosting, storage and delivery, Google for
          optional sign-in, and Google Tag Manager/Analytics to understand how
          the site is used. We do not sell personal information. Phone numbers
          are only shared with signed-in buyers when the seller opts in, and
          only after a contact action.
        </p>
      </section>

      <section className="space-y-2 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-[17px] font-semibold text-foreground">
          Retention and your choices
        </h2>
        <p>
          You can edit or remove listings and change your phone visibility in
          your account settings. Abandoned drafts are deleted after seven days.
          Photos for removed or rejected listings are deleted. Contact privacy
          settings and listing controls are available in your account.
        </p>
      </section>

      <section className="space-y-2 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-[17px] font-semibold text-foreground">
          Contact
        </h2>
        <p>
          For privacy questions or deletion requests, email{" "}
          <span className="font-medium text-foreground">
            privacy@iexchangehub.com
          </span>
          .
        </p>
      </section>
    </PageShell>
  );
}
