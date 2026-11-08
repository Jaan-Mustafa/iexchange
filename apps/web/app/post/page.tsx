import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { PostForm } from "@/components/post-form";

export const metadata: Metadata = {
  title: "Post an ad",
};

export default function PostPage() {
  return (
    <PageShell className="max-w-3xl">
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl font-semibold">Post your Apple device</h1>
        <p className="text-sm text-muted-foreground">
          Add the details buyers care about — condition, battery health and
          Activation Lock status.
        </p>
      </div>
      <PostForm />
    </PageShell>
  );
}
