"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, MessageCircle, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_URL, fetchMe, getToken, logout, type AuthUser } from "@/lib/auth";

export function AuthMenu() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let active = true;

    if (!getToken()) {
      setReady(true);
      return;
    }

    fetchMe().then((current) => {
      if (!active) return;
      setUser(current);
      setReady(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      return;
    }

    let active = true;
    const load = async () => {
      if (document.hidden) return;
      const token = getToken();
      if (!token) return;
      try {
        const response = await fetch(`${API_URL}/conversations/unread-count`, {
          headers: { authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = (await response.json()) as { unread?: number };
        if (active) setUnread(data.unread ?? 0);
      } catch {
        // Keep the last known count.
      }
    };

    void load();
    const timer = window.setInterval(load, 60_000);
    const onVisibility = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [user]);

  if (!ready) {
    return (
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-pulse rounded-full bg-surface-strong"
      />
    );
  }

  if (!user) {
    return (
      <Button asChild variant="ghost" size="sm" className="h-9">
        <Link href="/login">
          <User className="h-4 w-4" />
          <span className="hidden sm:inline">Sign in</span>
        </Link>
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <span className="hidden max-w-28 truncate text-[13px] font-medium sm:inline">
        {user.name ?? user.email}
      </span>
      <Button asChild variant="ghost" size="icon" className="relative h-9 w-9">
        <Link href="/inbox" aria-label="Inbox">
          <MessageCircle className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-semibold text-white">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Link>
      </Button>
      <Button asChild variant="ghost" size="icon" className="h-9 w-9">
        <Link href="/account" aria-label="Account settings">
          <Settings className="h-4 w-4" />
        </Link>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9"
        aria-label="Sign out"
        onClick={async () => {
          await logout();
          setUser(null);
          window.location.href = "/";
        }}
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}
