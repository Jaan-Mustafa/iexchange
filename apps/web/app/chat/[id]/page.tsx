import type { Metadata } from "next";
import { GuestChat } from "@/components/guest-chat";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Chat with seller",
  robots: { index: false },
};

type Params = Promise<{ id: string }>;

export default async function GuestChatPage({ params }: { params: Params }) {
  const { id } = await params;
  return (
    <PageShell className="max-w-3xl">
      <GuestChat conversationId={id} />
    </PageShell>
  );
}
