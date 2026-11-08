import type { Metadata } from "next";
import { ChatThread } from "@/components/chat-thread";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Conversation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <PageShell>
      <ChatThread conversationId={id} />
    </PageShell>
  );
}
