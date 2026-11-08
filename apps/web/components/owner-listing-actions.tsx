"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchMe, getToken } from "@/lib/auth";

const EDITABLE = ["draft", "pending_review", "rejected", "active"];

export function OwnerListingActions({
  listingId,
  sellerId,
  status,
}: {
  listingId: string;
  sellerId: string;
  status: string;
}) {
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (!getToken()) return;
    fetchMe().then((user) => setIsOwner(user?.id === sellerId));
  }, [sellerId]);

  if (!isOwner || !EDITABLE.includes(status)) return null;

  return (
    <Button asChild variant="outline" size="sm">
      <Link href={`/account/listings/${listingId}/edit`}>
        <Pencil className="h-3.5 w-3.5" />
        Edit listing
      </Link>
    </Button>
  );
}
