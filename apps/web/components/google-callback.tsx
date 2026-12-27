"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  API_URL,
  claimGuestConversations,
  setToken,
} from "@/lib/auth";

export function GoogleCallback() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const code = params.get("code");
    const requested = params.get("next");
    const next =
      requested && requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/";

    if (!code) {
      setFailed(true);
      return;
    }

    fetch(`${API_URL}/auth/google/exchange`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code }),
    })
      .then(async (response) => {
        const data = (await response.json().catch(() => ({}))) as {
          token?: string;
        };
        if (!response.ok || !data.token) throw new Error("exchange_failed");
        setToken(data.token);
        claimGuestConversations()
          .catch(() => undefined)
          .finally(() => {
            router.replace(next);
            router.refresh();
          });
      })
      .catch(() => setFailed(true));
  }, [router]);

  if (failed) {
    return (
      <div className="rounded-[24px] bg-surface p-8 text-center">
        <p className="font-medium">Google sign-in failed</p>
        <p className="mt-1 text-[14px] text-muted-foreground">
          The sign-in link expired or was cancelled. Please try again.
        </p>
        <Button asChild className="mt-4">
          <Link href="/login">Back to sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-[14px] text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" />
      Signing you in…
    </div>
  );
}
