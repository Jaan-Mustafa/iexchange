import type { Metadata } from "next";
import { ListingEditor } from "@/components/listing-editor";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Edit listing",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <PageShell>
      <ListingEditor listingId={id} />
    </PageShell>
  );
}
