import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { PostForm } from "@/components/post-form";

export const metadata: Metadata = {
  title: "Post an ad",
  alternates: { canonical: "/post" },
};

export default function PostPage() {
  return (
    <PageShell className="max-w-[720px]">
      <div className="mb-8 space-y-2">
        <h1 className="h1-type">Post your Apple device</h1>
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          Add the details buyers care about — condition, battery health and
          Activation Lock status.
        </p>
      </div>
      <PostForm />
    </PageShell>
  );
}
