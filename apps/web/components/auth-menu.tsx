"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchMe, getToken, logout, type AuthUser } from "@/lib/auth";

export function AuthMenu() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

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
